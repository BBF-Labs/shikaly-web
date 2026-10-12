"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

/** The default wait: long enough to cover a burst of keystrokes, short enough not to feel slow. */
export const DEFAULT_DEBOUNCE_MS = 300;

/**
 * `value`, once it has stopped changing for `delay` ms — e.g. a search box's text before it
 * becomes a request. A `delay` of 0 or less passes `value` straight through.
 *
 * Objects and arrays are compared by reference, so memoize them (or pass a string key) or every
 * render restarts the timer.
 */
export function useDebounce<T>(value: T, delay = DEFAULT_DEBOUNCE_MS): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    if (delay <= 0) return;
    const timeout = window.setTimeout(() => setDebouncedValue(value), delay);
    return () => window.clearTimeout(timeout);
  }, [value, delay]);

  return delay <= 0 ? value : debouncedValue;
}

export interface DebouncedCallback<Args extends unknown[]> {
  /** Schedules `callback` with these arguments, replacing any pending call. */
  run: (...args: Args) => void;
  /** Drops the pending call. */
  cancel: () => void;
  /** Runs the pending call now, if there is one. */
  flush: () => void;
}

/**
 * `callback`, run once calls have stopped for `delay` ms, with the last call's arguments — e.g. a
 * search handler that writes to the URL. `run`/`cancel`/`flush` are stable across renders, `run`
 * always calls the latest `callback`, and a pending call is dropped on unmount.
 *
 * ```ts
 * const search = useDebouncedCallback((text: string) => setValue("search", text));
 * <Input onChange={(e) => search.run(e.target.value)} onBlur={search.flush} />
 * ```
 */
export function useDebouncedCallback<Args extends unknown[]>(
  callback: (...args: Args) => void,
  delay = DEFAULT_DEBOUNCE_MS,
): DebouncedCallback<Args> {
  const callbackRef = useRef(callback);
  const timeoutRef = useRef<number | null>(null);
  const pendingArgsRef = useRef<Args | null>(null);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  const cancel = useCallback(() => {
    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = null;
    pendingArgsRef.current = null;
  }, []);

  const flush = useCallback(() => {
    const args = pendingArgsRef.current;
    cancel();
    if (args) callbackRef.current(...args);
  }, [cancel]);

  useEffect(() => cancel, [cancel]);

  const run = useCallback(
    (...args: Args) => {
      pendingArgsRef.current = args;
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
      timeoutRef.current = window.setTimeout(flush, delay);
    },
    [flush, delay],
  );

  return useMemo(() => ({ run, cancel, flush }), [run, cancel, flush]);
}
