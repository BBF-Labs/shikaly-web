"use client";

import { useEffect, useState, type ReactNode } from "react";

import "@/components/landing/home/landing.css";

import { cn } from "@/lib/utils";

type Mode = "light" | "dark";

const THEME_KEY = "theme";

function readMode(): Mode {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === "dark" || saved === "light") return saved;
  } catch {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function AuthShell({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<Mode>("light");

  useEffect(() => {
    const frame = requestAnimationFrame(() => setMode(readMode()));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div
      className={cn("lp lp-auth min-h-dvh", mode === "dark" && "dark")}
      data-theme={mode}
      style={{ colorScheme: mode }}
    >
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Albert+Sans:wght@400;500;600&display=swap"
        precedence="default"
      />
      {children}
    </div>
  );
}
