"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { describeRequestError, getErrorStatus, listenDisplaySync, postDisplaySync } from "@/lib";

import type { IDisplayCheckoutCart, IDisplayPairing, IDisplayScreen, IDisplayState, IDisplayStatus } from "@/interface";
import {
  attachDisplayHereRequest,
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
const AUTO_CONNECT_COOLDOWN_MS = 20000;
const LAST_SCREEN_KEY = "shikaly_till_last_screen";

function readLastScreen(deviceId: string): string | null {
  try {
    return window.localStorage.getItem(`${LAST_SCREEN_KEY}_${deviceId}`);
  } catch {
    return null;
  }
}

function clearLastScreen(deviceId: string): void {
  try {
    window.localStorage.removeItem(`${LAST_SCREEN_KEY}_${deviceId}`);
  } catch {
    // Nothing stored to clear.
  }
}

function writeLastScreen(deviceId: string, screenId: string): void {
  try {
    window.localStorage.setItem(`${LAST_SCREEN_KEY}_${deviceId}`, screenId);
  } catch {
    // Without storage the cashier simply taps Connect.
  }
}
const PUSH_DEBOUNCE_MS = 300;
const POPUP_NAME = "shikaly-customer-screen";

function screenUrl(pairing: IDisplayPairing): string {
  return `${window.location.origin}/display#code=${pairing.code}&session=${pairing.session_id}`;
}

/** The till's side of the customer screen: one code for the whole shift, approvals, remembered screens and the live sale. */
export function useTillDisplay(deviceId: string, branchId: string | null, shiftId: string | null, state: IDisplayState, checkout: IDisplayCheckoutCart | null = null) {
  const [pairing, setPairing] = useState<IDisplayPairing | null>(null);
  const [status, setStatus] = useState<IDisplayStatus | null>(null);
  const [screens, setScreens] = useState<IDisplayScreen[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sessionId = pairing?.session_id ?? null;
  const lastSent = useRef("");
  const startedFor = useRef<string | null>(null);
  const popupRef = useRef<Window | null>(null);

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
          if (cancelled) return;
          // A screen opened on this device is throttled once it is covered, so its server heartbeat can
          // lapse while it is still showing the sale. The window itself is the better witness.
          const popup = popupRef.current;
          if (popup?.closed) popupRef.current = null;
          setStatus(next.paired && !next.online && popup && !popup.closed ? { ...next, online: true } : next);
        })
        .catch((caught) => {
          if (cancelled || getErrorStatus(caught) !== 404) return;
          postDisplaySync(sessionId, { type: "close" });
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
  const connect = useCallback(
    (screenId: string) =>
      sessionId
        ? act(async () => {
            await connectDisplayScreenRequest(sessionId, screenId);
            writeLastScreen(deviceId, screenId);
          }, "We couldn't connect that screen. Make sure it is switched on and open.")
        : Promise.resolve(),
    [sessionId, act, deviceId],
  );
  const remember = useCallback(
    (name: string) =>
      sessionId
        ? act(async () => {
            const screen = await rememberDisplayRequest(sessionId, name);
            writeLastScreen(deviceId, screen.id);
          }, "We couldn't remember this screen.")
        : Promise.resolve(),
    [sessionId, act, deviceId],
  );
  const forget = useCallback((screenId: string) => act(() => forgetDisplayScreenRequest(screenId), "We couldn't remove that screen."), [act]);

  const stop = useCallback(async () => {
    if (!sessionId) return;
    setBusy(true);
    try {
      await endDisplayRequest(sessionId);
    } catch {
      // The screen disappears from the till either way.
    } finally {
      clearLastScreen(deviceId);
      popupRef.current = null;
      postDisplaySync(sessionId, { type: "close" });
      setPairing(null);
      setStatus(null);
      startedFor.current = null;
      setBusy(false);
      void start();
    }
  }, [sessionId, start, deviceId]);

  const pendingOpen = useRef(false);

  const openHere = useCallback(() => {
    const popup = window.open(pairing ? screenUrl(pairing) : `${window.location.origin}/display?opening=1`, POPUP_NAME, "popup,width=1024,height=768");
    popup?.focus();
    popupRef.current = popup;
    pendingOpen.current = !pairing;
  }, [pairing]);

  useEffect(() => {
    const popup = popupRef.current;
    if (!pairing || !pendingOpen.current || !popup || popup.closed) return;
    pendingOpen.current = false;
    popup.location.replace(screenUrl(pairing));
  }, [pairing]);

  const paired = !!status?.paired;
  const online = !!status?.online;
  const lastAttach = useRef(0);

  useEffect(() => {
    if (!sessionId) return;
    return listenDisplaySync(sessionId, (message) => {
      if (message.type !== "hello" || Date.now() - lastAttach.current < 1500) return;
      lastAttach.current = Date.now();
      attachDisplayHereRequest(sessionId)
        .then((result) => {
          postDisplaySync(sessionId, { type: "attach", token: result.token, channel: result.channel });
          setStatus((prev) =>
            prev
              ? { ...prev, paired: true, online: true }
              : { paired: true, online: true, code: pairing?.code ?? "", pending: null }
          );
        })
        .catch(() => undefined);
    });
  }, [sessionId, pairing?.code]);

  const lastAuto = useRef(0);
  useEffect(() => {
    if (!sessionId || !status || online) return;
    const last = readLastScreen(deviceId);
    const target = last ? screens.find((screen) => screen.id === last && screen.online) : undefined;
    if (!target || Date.now() - lastAuto.current < AUTO_CONNECT_COOLDOWN_MS) return;
    lastAuto.current = Date.now();
    void connectDisplayScreenRequest(sessionId, target.id).catch(() => undefined);
  }, [sessionId, status, online, screens, deviceId]);

  useEffect(() => {
    if (online) lastSent.current = "";
  }, [online]);
  const serialized = JSON.stringify(state);
  const serializedCheckout = JSON.stringify(checkout);
  useEffect(() => {
    if (!paired) return;
    const sentAt = Date.now();
    const stamped = { ...(JSON.parse(serialized) as IDisplayState), sent_at: sentAt };
    postDisplaySync(sessionId, { type: "state", state: stamped });
    const sending = `${serialized}|${serializedCheckout}`;
    if (!sessionId || sending === lastSent.current) return;
    const timer = window.setTimeout(() => {
      lastSent.current = sending;
      void pushDisplayStateRequest(sessionId, stamped, JSON.parse(serializedCheckout) as IDisplayCheckoutCart | null).catch(() => {
        lastSent.current = "";
      });
    }, PUSH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [sessionId, paired, online, serialized, serializedCheckout]);

  return {
    pairing,
    code: status?.code ?? pairing?.code ?? null,
    paired,
    online,
    pending: status?.pending ?? null,
    customerCheckout: status?.customer_checkout ?? null,
    screens,
    busy,
    error,
    connected: paired && online,
    waiting: paired && !online,
    decide,
    connect,
    remember,
    forget,
    stop,
    openHere,
  };
}
