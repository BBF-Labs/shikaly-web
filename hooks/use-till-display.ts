"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { IDisplayPairing, IDisplayState } from "@/interface";
import { endDisplayRequest, getDisplayStatusRequest, pushDisplayStateRequest, startDisplayPairingRequest } from "@/services/display.service";

const STATUS_MS = 4000;
const PUSH_DEBOUNCE_MS = 300;

/** The till's side of the customer screen: pair it, see if it is connected, and keep it in step with the sale. */
export function useTillDisplay(deviceId: string, branchId: string | null, state: IDisplayState) {
  const [pairing, setPairing] = useState<IDisplayPairing | null>(null);
  const [paired, setPaired] = useState(false);
  const [online, setOnline] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sessionId = pairing?.session_id ?? null;
  const lastSent = useRef("");

  const start = useCallback(async () => {
    setBusy(true);
    setError(null);
    try {
      setPaired(false);
      setOnline(false);
      lastSent.current = "";
      setPairing(await startDisplayPairingRequest(deviceId, branchId));
    } catch {
      setError("We couldn't start the customer screen. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }, [deviceId, branchId]);

  const stop = useCallback(async () => {
    if (!sessionId) return;
    setBusy(true);
    try {
      await endDisplayRequest(sessionId);
    } catch {
      // The screen disappears from the till either way.
    } finally {
      setPairing(null);
      setPaired(false);
      setOnline(false);
      setBusy(false);
    }
  }, [sessionId]);

  useEffect(() => {
    if (!sessionId) return;
    let cancelled = false;
    const check = () =>
      getDisplayStatusRequest(sessionId)
        .then((status) => {
          if (cancelled) return;
          setPaired(status.paired);
          setOnline(status.online);
        })
        .catch(() => undefined);
    void check();
    const timer = window.setInterval(check, STATUS_MS);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [sessionId]);

  const serialized = JSON.stringify(state);
  useEffect(() => {
    if (!sessionId || !paired || serialized === lastSent.current) return;
    const timer = window.setTimeout(() => {
      lastSent.current = serialized;
      void pushDisplayStateRequest(sessionId, JSON.parse(serialized) as IDisplayState).catch(() => {
        lastSent.current = "";
      });
    }, PUSH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [sessionId, paired, serialized]);

  return { pairing, paired, online, busy, error, start, stop, connected: !!sessionId && paired };
}
