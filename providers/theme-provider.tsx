"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ComponentProps } from "react";

/**
 * Silences one specific, known-false-positive dev warning: `next-themes`
 * (unmaintained since ~March 2025 — see pacocoursey/next-themes#385/#387,
 * both filed and still open with no fix) injects its anti-flash-of-unstyled-
 * content script as a plain `React.createElement("script", ...)` inside a
 * Client Component. React 19's newer script-hoisting warns on any `<script>`
 * it encounters while rendering a component tree client-side ("Scripts
 * inside React components are never executed when rendering on the
 * client"), but that's not true of this one: it's part of the initial
 * server-rendered HTML, the browser's own HTML parser executes it before
 * React ever hydrates (that's the entire point — it sets the theme class
 * before first paint, avoiding a flash), and removing it would bring the
 * flash back. shadcn/ui hit the exact same false positive with the exact
 * same library (shadcn-ui/ui#10104/#10200) and its own recommended
 * workaround is this same targeted `console.error` filter — scoped to dev
 * only, and to this one message string only, so every other console error
 * still surfaces normally. Installed at module scope (not inside an effect)
 * so it's in place before `NextThemesProvider`'s first render, not after. The same warning
 * fires for `app/layout.tsx`'s own inline `<script>` (the sidebar-preference snippet, which must
 * run while the parser is still in `<head>`), so the filter covers that one too.
 * Remove this the moment `next-themes` ships a real fix, or if this app
 * ever migrates off it.
 */
if (typeof window !== "undefined" && process.env.NODE_ENV === "development") {
  const originalConsoleError = console.error;
  console.error = (...args: unknown[]) => {
    // Any argument, not just the first: a server log Next replays in the browser (the
    // `<script>` in `RootLayout`'s `<head>`) puts the message after its styling placeholders.
    if (args.some((arg) => typeof arg === "string" && arg.includes("Encountered a script tag"))) {
      return;
    }
    originalConsoleError(...args);
  };
}

export function ThemeProvider({
  children,
  ...props
}: ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
