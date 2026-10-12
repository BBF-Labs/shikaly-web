"use client";

import { useEffect, useState } from "react";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export function CountdownTimer() {
  // Target: Q1 Launch
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({
    days: 48,
    hours: 14,
    minutes: 32,
    seconds: 15,
  });

  useEffect(() => {
    // Target date: 48 days from reference
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + 48);

    const timer = setInterval(() => {
      const now = new Date().getTime();
      const difference = targetDate.getTime() - now;

      if (difference <= 0) {
        clearInterval(timer);
        return;
      }

      setTimeLeft({
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const items = [
    { label: "DAYS", value: timeLeft.days },
    { label: "HOURS", value: timeLeft.hours },
    { label: "MINUTES", value: timeLeft.minutes },
    { label: "SECONDS", value: timeLeft.seconds },
  ];

  return (
    <div className="flex items-center justify-center gap-3 sm:gap-4">
      {items.map((item) => (
        <div
          key={item.label}
          className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-3 sm:px-6 sm:py-4 backdrop-blur-md shadow-lg shadow-black/20 min-w-[70px] sm:min-w-[96px]"
        >
          <span className="font-mono text-2xl sm:text-4xl font-bold tracking-tight text-white tabular-nums">
            {String(item.value).padStart(2, "0")}
          </span>
          <span className="mt-1 text-[10px] sm:text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            {item.label}
          </span>
        </div>
      ))}
    </div>
  );
}
