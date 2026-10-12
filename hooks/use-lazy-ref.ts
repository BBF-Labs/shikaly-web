import * as React from "react";

/** A ref initialised once, on the first render, by calling `fn`. */
export function useLazyRef<T>(fn: () => T) {
  const ref = React.useRef(null as T | null);

  if (ref.current === null) {
    ref.current = fn();
  }

  return ref as React.RefObject<T>;
}
