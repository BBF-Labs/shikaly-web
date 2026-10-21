"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { describeRequestError, postDisplaySync } from "@/lib";

import type { IDisplayPairing, IDisplayScreen, IDisplayState, IDisplayStatus } from "@/interface";
import {
  connectDisplayScreenRequest,
  decideDisplayRequest,
  endDisplayRequest,
  forgetDisplayScreenRequest,
  getDisplayStatusRequest,
  listDisplayScreensRequest,
  pushDisplayStateRequest,
  rememberDisplayRequest,
  startDisplayPairingRequest,
} from "@/services/display.service";

const STATUS_MS = 3000;
const PUSH_DEBOUNCE_MS = 300;

/** The till's side of the customer screen: one code for the whole shift, approvals, remembered screens and the live sale. */
export function useTillDisplay(deviceId: string, branchId: string | null, shiftId: string | null, state: IDisplayState) {
  const [pairing, setPairing] = useState<IDisplayPairing | null>(null);
  const [status, setStatus] = useState<IDisplayStatus | null>(null);
  const [screens, setScreens] = useState<IDisplayScreen[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sessionId = pairing?.session_id ?? null;
  const lastSent = useRef("");
  const startedFor = useRef<string | null>(null);

  const start = useCallback(async () => {
    if (!deviceId) return;
    setError(null);
    try {
      setPairing(await startDisplayPairingRequest(deviceId, branchId, shiftId));
    } catch {
      setError("We couldn't start the customer screen. Check your connection and try again.");
    }
  }, [deviceId, branchId, shiftId]);

  useEffect(() => {
    const key = `${deviceId}|${shiftId ?? ""}`;
    if (!deviceId || startedFor.current === key) return;
    startedFor.current = key;
    lastSent.current = "";
    void start();
  }, [deviceId, shiftId, start]);

  const refreshScreens = useCallback(async () => {
    try {
      setScreens(await listDisplayScreensRequest(branchId));
    } catch {
      setScreens([]);
    }
  }, [branchId]);

  useEffect(() => {
    if (!sessionId) return;
    let cancelled = false;
    const check = () =>
      getDisplayStatusRequest(sessionId)
        .then((next) => {
          if (!cancelled) setStatus(next);
        })
        .catch(() => {
          if (cancelled) return;
          postDisplaySync({ type: "close" });
          setPairing(null);
          setStatus(null);
        });
    void check();
    void refreshScreens();
    const timer = window.setInterval(check, STATUS_MS);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [sessionId, refreshScreens]);

  const act = useCallback(
    async (work: () => Promise<unknown>, failure: string) => {
      setBusy(true);
      setError(null);
      try {
        await work();
        if (sessionId) setStatus(await getDisplayStatusRequest(sessionId));
        await refreshScreens();
      } catch (caught) {
        setError(describeRequestError(caught) || failure);
      } finally {
        setBusy(false);
      }
    },
    [sessionId, refreshScreens],
  );

  const decide = useCallback((allow: boolean) => (sessionId ? act(() => decideDisplayRequest(sessionId, allow), "We couldn't answer that screen.") : Promise.resolve()), [sessionId, act]);
  const connect = useCallback((screenId: string) => (sessionId ? act(() => connectDisplayScreenRequest(sessionId, screenId), "We couldn't connect that screen. Make sure it is switched on and open.") : Promise.resolve()), [sessionId, act]);
  const remember = useCallback((name: string) => (sessionId ? act(() => rememberDisplayRequest(sessionId, name), "We couldn't remember this screen.") : Promise.resolve()), [sessionId, act]);
  const forget = useCallback((screenId: string) => act(() => forgetDisplayScreenRequest(screenId), "We couldn't remove that screen."), [act]);

  const stop = useCallback(async () => {
    if (!sessionId) return;
    setBusy(true);
    try {
      await endDisplayRequest(sessionId);
    } catch {
      // The screen disappears from the till either way.
    } finally {
      postDisplaySync({ type: "close" });
      setPairing(null);
      setStatus(null);
      startedFor.current = null;
      setBusy(false);
      void start();
    }
  }, [sessionId, start]);

  const openHere = useCallback(() => {
    if (!pairing) return;
    window.open(`${window.location.origin}/display#code=${pairing.code}`, "shikaly-customer-screen", "popup,width=1024,height=768");
  }, [pairing]);

  const paired = !!status?.paired;
  const serialized = JSON.stringify(state);
  useEffect(() => {
    if (paired) postDisplaySync({ type: "state", state: JSON.parse(serialized) as IDisplayState });
  }, [paired, serialized]);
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

  return {
    pairing,
    code: status?.code ?? pairing?.code ?? null,
    paired,
    online: !!status?.online,
    pending: status?.pending ?? null,
    screens,
    busy,
    error,
    connected: paired,
    decide,
    connect,
    remember,
    forget,
    stop,
    openHere,
  };
}
