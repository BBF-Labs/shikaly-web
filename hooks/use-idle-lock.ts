"use client";

import { useEffect, useLayoutEffect, useRef } from "react";

const ACTIVITY_EVENTS: Array<keyof WindowEventMap> = [
  "pointerdown",
  "pointermove",
  "keydown",
  "wheel",
  "touchstart",
];

export interface UseIdleLockOptions {
  timeoutMs: number;
  enabled?: boolean;
  onIdle: () => void;
}

export function useIdleLock({ timeoutMs, enabled = true, onIdle }: UseIdleLockOptions): void {
  const onIdleRef = useRef(onIdle);
  useLayoutEffect(() => {
    onIdleRef.current = onIdle;
  });

  useEffect(() => {
    if (!enabled || timeoutMs <= 0 || typeof window === "undefined") return;

    let timer: number | undefined;

    const resetTimer = () => {
      if (timer !== undefined) {
        window.clearTimeout(timer);
      }
      timer = window.setTimeout(() => {
        onIdleRef.current();
      }, timeoutMs);
    };

    resetTimer();

    const handler = () => {
      resetTimer();
    };

    ACTIVITY_EVENTS.forEach((evt) => {
      window.addEventListener(evt, handler, { passive: true });
    });

    return () => {
      if (timer !== undefined) {
        window.clearTimeout(timer);
      }
      ACTIVITY_EVENTS.forEach((evt) => {
        window.removeEventListener(evt, handler);
      });
    };
  }, [enabled, timeoutMs]);
}
