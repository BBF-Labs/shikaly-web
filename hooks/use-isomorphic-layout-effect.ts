import * as React from "react";

/** `useLayoutEffect` in the browser, `useEffect` during server rendering (where layout effects warn). */
export function useIsomorphicLayoutEffect(effect: React.EffectCallback, deps?: React.DependencyList) {
  const useLayout = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;
  useLayout(effect, deps);
}
