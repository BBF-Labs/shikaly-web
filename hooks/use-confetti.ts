"use client";

import { useEffect } from "react";

const SHIKALY_COLORS = ["#0F5132", "#EA580C", "#F04E1E", "#A7E3C1", "#FAF7F2"];

/** Fires a short burst in Shikaly's colours once, unless the visitor asked for less motion. */
export function useConfetti(active: boolean): void {
  useEffect(() => {
    if (!active || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    void import("canvas-confetti").then(({ default: confetti }) => {
      if (cancelled) return;
      const shoot = (origin: { x: number; y: number }, angle: number) =>
        confetti({ particleCount: 70, spread: 70, startVelocity: 45, angle, origin, colors: SHIKALY_COLORS, disableForReducedMotion: true });
      shoot({ x: 0.1, y: 0.7 }, 60);
      shoot({ x: 0.9, y: 0.7 }, 120);
      window.setTimeout(() => !cancelled && confetti({ particleCount: 90, spread: 100, origin: { x: 0.5, y: 0.4 }, colors: SHIKALY_COLORS }), 250);
    });
    return () => {
      cancelled = true;
    };
  }, [active]);
}
