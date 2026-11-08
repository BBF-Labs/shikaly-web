"use client";

import { useCallback, useEffect, useMemo } from "react";

import {
  DEFAULT_SOUND_SETTINGS,
  installSoundUnlock,
  normalizeSoundSettings,
  playSound,
  STORAGE_KEYS,
  type ISoundSettings,
  type TSoundEvent,
} from "@/lib";

import { useLocalStorage } from "./use-local-storage";

// This till's sound effects: `play` respects the stored mute and volume, which the till menu changes.
export function useSound() {
  const [stored, setStored] = useLocalStorage<ISoundSettings>(STORAGE_KEYS.POS_SOUND, DEFAULT_SOUND_SETTINGS);
  const settings = useMemo(() => normalizeSoundSettings(stored), [stored]);

  useEffect(() => {
    installSoundUnlock();
  }, []);

  const play = useCallback((event: TSoundEvent) => playSound(event, settings), [settings]);
  const setMuted = useCallback((muted: boolean) => setStored({ ...settings, muted }), [settings, setStored]);
  const setVolume = useCallback(
    (volume: number) => setStored(normalizeSoundSettings({ ...settings, volume, muted: false })),
    [settings, setStored],
  );

  return { play, settings, setMuted, setVolume };
}
