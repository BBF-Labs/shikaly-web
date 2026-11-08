"use client";

import { Volume2 } from "lucide-react";
import { useEffect, useState } from "react";

import { readSoundSettings, soundsUnlocked, unlockSounds } from "@/lib";

// Browsers keep a page silent until someone taps it, and nobody taps a customer screen while it runs.
// This asks once, when the screen is set up, and hides as soon as sounds can play.
export function SoundUnlockButton() {
  const [needed, setNeeded] = useState(false);

  useEffect(() => {
    if (readSoundSettings().muted) return;
    void unlockSounds().then((ready) => setNeeded(!ready && !soundsUnlocked()));
  }, []);

  if (!needed) return null;

  return (
    <button
      type="button"
      onClick={() => void unlockSounds().then((ready) => setNeeded(!ready))}
      className="fixed right-4 bottom-4 z-50 inline-flex h-14 items-center gap-2 rounded-full bg-(--lp-ink) px-6 text-base font-semibold text-(--lp-bg) shadow-lg transition-transform active:scale-[0.97]"
    >
      <Volume2 className="size-5" aria-hidden="true" />
      Tap to turn on sounds
    </button>
  );
}
