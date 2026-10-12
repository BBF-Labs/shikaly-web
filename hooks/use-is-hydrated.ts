"use client";

import { useSyncExternalStore } from "react";

function subscribe() {
  return () => {};
}

function getServerSnapshot() {
  return false;
}

function getClientSnapshot() {
  return true;
}

/**
 * Tells a component whether the app's first hydration pass has completed.
 * Use this instead of a local `useState(false)` + mount effect when a
 * component's root render depends on client-only storage (sessionStorage,
 * localStorage) and needs to avoid a hydration mismatch on a fresh page
 * load — without also paying that gate's one-tick delay on every later
 * client-side navigation into the same component.
 *
 * Built on `useSyncExternalStore` rather than `useState` + `useEffect`:
 * React resolves the server/client snapshot difference itself as part of
 * hydrating the page, so there's no explicit `setState` call inside an
 * effect body causing an extra render. It also naturally gives the
 * "only a true first-ever page load pays the delay" behavior for free —
 * `getServerSnapshot` is only ever consulted while React is hydrating
 * server-rendered markup, so a component that mounts later purely from
 * client-side navigation (nothing to hydrate for that subtree) goes
 * straight to `getClientSnapshot`, `true`, from its very first render.
 */
export function useIsHydrated() {
  return useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
}
