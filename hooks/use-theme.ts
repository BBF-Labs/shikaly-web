"use client";

import { useTheme as useNextTheme } from "next-themes";

import { useIsHydrated } from "@/hooks/use-is-hydrated";

/**
 * Wraps next-themes' own `useTheme` with a hydration guard: `theme`/
 * `resolvedTheme` come from localStorage/system preference, which the server
 * has no way to know — reading them before the client has hydrated is a
 * mismatch waiting to happen. Consumers get `undefined` until it's actually
 * safe to render theme-dependent UI, the same guard `useIsHydrated` provides
 * elsewhere in this app.
 */
export function useTheme() {
  const mounted = useIsHydrated();
  const { theme, resolvedTheme, setTheme, themes, systemTheme } = useNextTheme();

  return {
    theme: mounted ? theme : undefined,
    resolvedTheme: mounted ? resolvedTheme : undefined,
    systemTheme: mounted ? systemTheme : undefined,
    setTheme,
    themes,
  };
}
