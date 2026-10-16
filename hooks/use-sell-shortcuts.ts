"use client";

import { useEffect, useRef } from "react";

/** The till's function keys. Esc is left to each dialog, which closes itself. */
export type TSellShortcut = "F2" | "F4" | "F8" | "F9";

/**
 * Binds the till's function-key shortcuts (F2 search, F4 hold, F8 pay, F9 refund) on the whole page.
 * Function keys work even while a field has focus, since typing never produces them.
 */
export function useSellShortcuts(handlers: Partial<Record<TSellShortcut, () => void>>, enabled = true) {
  const handlersRef = useRef(handlers);
  useEffect(() => {
    handlersRef.current = handlers;
  }, [handlers]);

  useEffect(() => {
    if (!enabled) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      const handler = handlersRef.current[event.key as TSellShortcut];
      if (!handler || event.ctrlKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      handler();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [enabled]);
}
