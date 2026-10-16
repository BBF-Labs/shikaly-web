"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { isPlausibleBarcode, type TBarcodeFormat } from "@/lib";

/** The formats asked of the detector: retail codes and Code-128 store labels. */
const WANTED_FORMATS: TBarcodeFormat[] = ["ean_13", "ean_8", "upc_a", "upc_e", "code_128"];
/** How often a frame is handed to the detector. Fast enough to feel instant, light on a phone. */
const SCAN_INTERVAL_MS = 150;
/** The same code seen again within this window is the same scan, not a second one. */
const REPEAT_WINDOW_MS = 2500;
const VIBRATE_MS = 60;
const BEEP_HZ = 1760;
const BEEP_SECONDS = 0.09;
const BEEP_GAIN = 0.08;

/** The slice of the (not yet in lib.dom) Shape Detection API this hook uses. */
interface IDetectedBarcode {
  rawValue: string;
  format: string;
}
interface IBarcodeDetector {
  detect(source: HTMLVideoElement): Promise<IDetectedBarcode[]>;
}
interface IBarcodeDetectorConstructor {
  new (options: { formats: string[] }): IBarcodeDetector;
  getSupportedFormats(): Promise<string[]>;
}
/** `torch` is in the Image Capture spec, not lib.dom's track types. */
type TTorchCapabilities = MediaTrackCapabilities & { torch?: boolean };

/**
 * Where the camera is: starting up, scanning, or why it can't (no BarcodeDetector in this browser,
 * permission refused, no camera, anything else).
 */
export type TCameraScanStatus = "starting" | "scanning" | "unsupported" | "denied" | "no-camera" | "error";

export interface IUseCameraBarcodeOptions {
  /** Called once per distinct, check-digit-valid code. */
  onDetected: (code: string, format: TBarcodeFormat) => void;
  /** False pauses everything and releases the camera. */
  enabled?: boolean;
}

function detectorConstructor(): IBarcodeDetectorConstructor | null {
  if (typeof window === "undefined") return null;
  return (window as unknown as { BarcodeDetector?: IBarcodeDetectorConstructor }).BarcodeDetector ?? null;
}

function statusForError(error: unknown): TCameraScanStatus {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError" || name === "SecurityError") return "denied";
  if (name === "NotFoundError" || name === "OverconstrainedError") return "no-camera";
  return "error";
}

/** A short beep and a buzz, so the scan is noticed on a noisy shop floor. */
function confirmScan() {
  try {
    navigator.vibrate?.(VIBRATE_MS);
  } catch {
    // Not every browser lets a page vibrate; the beep still plays.
  }
  try {
    const AudioContextClass =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const context = new AudioContextClass();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.value = BEEP_HZ;
    gain.gain.value = BEEP_GAIN;
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + BEEP_SECONDS);
    oscillator.onended = () => void context.close();
  } catch {
    // Audio blocked: the vibration (or the result on screen) is enough.
  }
}

/**
 * The camera side of PWA scanning: opens the rear camera on the returned video ref, feeds frames
 * to the browser's BarcodeDetector, validates EAN/UPC check digits before reporting, and offers a
 * torch where the camera has one. Releases the camera on unmount or when `enabled` turns false.
 */
export function useCameraBarcode({ onDetected, enabled = true }: IUseCameraBarcodeOptions) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const trackRef = useRef<MediaStreamTrack | null>(null);
  const onDetectedRef = useRef(onDetected);
  const [status, setStatus] = useState<TCameraScanStatus>(() =>
    detectorConstructor() ? "starting" : "unsupported",
  );
  const [torchAvailable, setTorchAvailable] = useState(false);
  const [torchOn, setTorchOn] = useState(false);

  useEffect(() => {
    onDetectedRef.current = onDetected;
  }, [onDetected]);

  useEffect(() => {
    const Detector = detectorConstructor();
    if (!enabled || !Detector) return;

    let cancelled = false;
    let timer: number | undefined;
    let stream: MediaStream | null = null;
    let last = { code: "", at: 0 };

    const stop = () => {
      if (timer !== undefined) window.clearTimeout(timer);
      stream?.getTracks().forEach((track) => track.stop());
      trackRef.current = null;
    };

    const start = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new DOMException("No camera API", "NotSupportedError");
        const supported = await Detector.getSupportedFormats();
        const formats = WANTED_FORMATS.filter((format) => supported.includes(format));
        if (formats.length === 0) {
          if (!cancelled) setStatus("unsupported");
          return;
        }
        const detector = new Detector({ formats });
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } },
        });
        if (cancelled) return stop();

        const track = stream.getVideoTracks()[0] ?? null;
        trackRef.current = track;
        const capabilities = (track?.getCapabilities?.() ?? {}) as TTorchCapabilities;
        setTorchAvailable(!!capabilities.torch);

        const video = videoRef.current;
        if (!video) return stop();
        video.srcObject = stream;
        await video.play();
        if (cancelled) return stop();
        setStatus("scanning");

        const tick = async () => {
          if (cancelled) return;
          try {
            if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
              const results = await detector.detect(video);
              for (const result of results) {
                const format = result.format as TBarcodeFormat;
                const code = result.rawValue.trim();
                if (!isPlausibleBarcode(code, format)) continue;
                const now = Date.now();
                if (code === last.code && now - last.at < REPEAT_WINDOW_MS) continue;
                last = { code, at: now };
                confirmScan();
                onDetectedRef.current(code, format);
                break;
              }
            }
          } catch {
            // A frame the detector couldn't read; try the next one.
          }
          if (!cancelled) timer = window.setTimeout(tick, SCAN_INTERVAL_MS);
        };
        void tick();
      } catch (error) {
        stop();
        if (!cancelled) setStatus(statusForError(error));
      }
    };

    void start();
    return () => {
      cancelled = true;
      stop();
    };
  }, [enabled]);

  const toggleTorch = useCallback(async () => {
    const track = trackRef.current;
    if (!track) return;
    const next = !torchOn;
    try {
      await track.applyConstraints({ advanced: [{ torch: next } as MediaTrackConstraintSet] });
      setTorchOn(next);
    } catch {
      setTorchAvailable(false);
    }
  }, [torchOn]);

  return { videoRef, status, torchAvailable, torchOn, toggleTorch };
}
