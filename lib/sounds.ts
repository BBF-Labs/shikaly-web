import { getItem } from "./local-storage";
import { STORAGE_KEYS } from "./storage-keys";

export type TSoundEvent =
  | "keypad"
  | "item_added"
  | "scan_ok"
  | "scan_unknown"
  | "payment_success"
  | "error"
  | "sync_complete"
  | "offline"
  | "online";

export interface ISoundSettings {
  muted: boolean;
  // 0 to 1, applied on top of each sound's own level.
  volume: number;
}

export const DEFAULT_SOUND_SETTINGS: ISoundSettings = { muted: false, volume: 0.6 };

// The volume choices offered in the till menu: quiet, normal, loud.
export const SOUND_VOLUME_STEPS = [
  { label: "Quiet", value: 0.3 },
  { label: "Normal", value: 0.6 },
  { label: "Loud", value: 1 },
] as const;

// Made by scripts/generate-sounds.mjs.
const SOUND_FILES: Record<TSoundEvent, string> = {
  keypad: "/sounds/keypad.wav",
  item_added: "/sounds/item-added.wav",
  scan_ok: "/sounds/scan-ok.wav",
  scan_unknown: "/sounds/scan-unknown.wav",
  payment_success: "/sounds/payment-success.wav",
  error: "/sounds/error.wav",
  sync_complete: "/sounds/sync-complete.wav",
  offline: "/sounds/offline.wav",
  online: "/sounds/online.wav",
};

// The keypad tick plays on every press, so it sits well under the rest.
const EVENT_LEVEL: Record<TSoundEvent, number> = {
  keypad: 0.35,
  item_added: 0.7,
  scan_ok: 0.8,
  scan_unknown: 0.85,
  payment_success: 0.9,
  error: 0.9,
  sync_complete: 0.7,
  offline: 0.8,
  online: 0.8,
};

const VIBRATION: Partial<Record<TSoundEvent, number | number[]>> = {
  scan_ok: 40,
  payment_success: [40, 60, 40],
  scan_unknown: [80, 50, 80],
  error: [80, 50, 80],
};

const UNLOCK_EVENTS = ["pointerdown", "keydown", "touchstart"] as const;

let context: AudioContext | null = null;
let unlockInstalled = false;
const bytes = new Map<TSoundEvent, Promise<ArrayBuffer | null>>();
const buffers = new Map<TSoundEvent, AudioBuffer>();
const decoding = new Map<TSoundEvent, Promise<AudioBuffer | null>>();

export function normalizeSoundSettings(value: unknown): ISoundSettings {
  if (!value || typeof value !== "object") return DEFAULT_SOUND_SETTINGS;
  const raw = value as Partial<ISoundSettings>;
  const volume =
    typeof raw.volume === "number" && Number.isFinite(raw.volume)
      ? Math.min(1, Math.max(0, raw.volume))
      : DEFAULT_SOUND_SETTINGS.volume;
  return { muted: raw.muted === true, volume };
}

export function readSoundSettings(): ISoundSettings {
  return normalizeSoundSettings(getItem<ISoundSettings>(STORAGE_KEYS.POS_SOUND));
}

function audioContextClass(): typeof AudioContext | null {
  if (typeof window === "undefined") return null;
  return (
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext ??
    null
  );
}

function fetchSound(event: TSoundEvent): Promise<ArrayBuffer | null> {
  let pending = bytes.get(event);
  if (!pending) {
    pending = fetch(SOUND_FILES[event])
      .then((response) => (response.ok ? response.arrayBuffer() : null))
      .catch(() => null);
    bytes.set(event, pending);
  }
  return pending;
}

function decodeSound(audio: AudioContext, event: TSoundEvent) {
  const cached = buffers.get(event);
  if (cached) return Promise.resolve(cached);
  const pending = decoding.get(event);
  if (pending) return pending;
  const request = fetchSound(event)
    .then((data) => (data ? audio.decodeAudioData(data.slice(0)) : null))
    .then((buffer) => {
      if (buffer) buffers.set(event, buffer);
      return buffer;
    })
    .catch(() => null)
    .finally(() => decoding.delete(event));
  decoding.set(event, request);
  return request;
}

function playBuffer(audio: AudioContext, event: TSoundEvent, settings: ISoundSettings, buffer: AudioBuffer) {
  try {
    const source = audio.createBufferSource();
    const gain = audio.createGain();
    source.buffer = buffer;
    gain.gain.value = settings.volume * EVENT_LEVEL[event];
    source.connect(gain).connect(audio.destination);
    source.start();
  } catch {
    // Audio failed this time; the screen still shows what happened.
  }
}

function unlock(): Promise<boolean> {
  const AudioContextClass = audioContextClass();
  if (!AudioContextClass) return Promise.resolve(false);
  try {
    context ??= new AudioContextClass();
  } catch {
    return Promise.resolve(false);
  }
  const audio = context;
  (Object.keys(SOUND_FILES) as TSoundEvent[]).forEach((event) => decodeSound(audio, event));
  if (audio.state === "running") {
    removeUnlockListeners();
    return Promise.resolve(true);
  }
  return audio
    .resume()
    .then(() => {
      if (audio.state === "running") removeUnlockListeners();
      return audio.state === "running";
    })
    .catch(() => false);
}

// A screen nobody touches (the customer screen) never unlocks audio by itself, so it offers a tap that
// calls this. Resolves true once sounds can play.
export function unlockSounds(): Promise<boolean> {
  installSoundUnlock();
  return unlock();
}

export function soundsUnlocked(): boolean {
  return context?.state === "running";
}

function unlockListener() {
  void unlock();
}

function removeUnlockListeners() {
  UNLOCK_EVENTS.forEach((name) => window.removeEventListener(name, unlockListener, true));
}

// Browsers only start audio after a person interacts with the page: the sound files are fetched now,
// and the audio context is created and resumed on the first tap or key press.
export function installSoundUnlock() {
  if (unlockInstalled || typeof window === "undefined") return;
  unlockInstalled = true;
  (Object.keys(SOUND_FILES) as TSoundEvent[]).forEach((event) => void fetchSound(event));
  UNLOCK_EVENTS.forEach((name) => window.addEventListener(name, unlockListener, { capture: true, passive: true }));
}

function vibrate(event: TSoundEvent) {
  const pattern = VIBRATION[event];
  if (pattern === undefined || typeof navigator === "undefined") return;
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // Not every browser lets a page vibrate.
  }
}

// Plays one sound and its buzz. Silent until the first interaction has unlocked audio; a muted till
// still buzzes, since a buzz is silent.
export function playSound(event: TSoundEvent, settings: ISoundSettings = readSoundSettings()) {
  vibrate(event);
  if (settings.muted || settings.volume <= 0) return;
  installSoundUnlock();
  const audio = context;
  if (!audio) return;
  const resume = audio.state === "running" ? Promise.resolve() : audio.resume();
  void resume
    .then(() => decodeSound(audio, event))
    .then((buffer) => {
      if (buffer && audio.state === "running") playBuffer(audio, event, settings, buffer);
    })
    .catch(() => undefined);
}
