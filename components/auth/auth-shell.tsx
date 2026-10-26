"use client";

import { useTheme } from "next-themes";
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

export function AuthShell({ children, variant = "auth" }: { children: ReactNode; variant?: "auth" | "app" }) {
  const { resolvedTheme } = useTheme();
  const [mode, setMode] = useState<Mode>("light");

  useEffect(() => {
    const frame = requestAnimationFrame(() =>
      setMode(resolvedTheme === "dark" || resolvedTheme === "light" ? resolvedTheme : readMode()),
    );
    return () => cancelAnimationFrame(frame);
  }, [resolvedTheme]);

  useEffect(() => {
    if (variant !== "app") return;
    const classes = ["lp", "lp-app", ...(mode === "dark" ? ["dark"] : [])];
    document.body.classList.add(...classes);
    document.body.dataset.theme = mode;
    return () => {
      document.body.classList.remove("lp", "lp-app", "dark");
      delete document.body.dataset.theme;
    };
  }, [variant, mode]);

  return (
    <div
      className={cn("lp min-h-dvh", variant === "app" ? "lp-app" : "lp-auth", mode === "dark" && "dark")}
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
