"use client";

import { useCallback, useEffect, useState } from "react";

export function useCountdown(initialSeconds = 0) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setTimeout(
      () => setSecondsLeft((value) => Math.max(value - 1, 0)),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [secondsLeft]);

  const start = useCallback(
    (seconds: number) => setSecondsLeft(Math.max(0, seconds)),
    [],
  );
  const reset = useCallback(
    () => setSecondsLeft(initialSeconds),
    [initialSeconds],
  );

  return { secondsLeft, isActive: secondsLeft > 0, start, reset };
}
