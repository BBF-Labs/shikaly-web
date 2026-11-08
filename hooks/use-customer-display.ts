"use client";

import Pusher from "pusher-js";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

import type { IDisplayCheckoutResult, IDisplayPairResult, IDisplaySnapshot, IDisplayState, IFeedbackSubmission, TDisplayPayMode } from "@/interface";
import { getErrorStatus, listenDisplaySync, postDisplaySync, scopedDisplayKey } from "@/lib";
import { getDisplayStateRequest, pairDisplayRequest, standbyDisplayRequest, startDisplayCheckoutRequest, submitFeedbackRequest } from "@/services/display.service";
import { CONFIG } from "@/utils/config";

const TOKEN_KEY = "shikaly_display_token";
const CHANNEL_KEY = "shikaly_display_channel";
const SCREEN_KEY = "shikaly_display_screen";
const SESSION_KEY = "shikaly_display_session";
const POLL_MS = 3000;
const CLAIM_MS = 2000;
const LOST_AFTER_MISSES = 3;

interface IScreenCredentials {
  screen_id: string;
  secret: string;
}

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string | null): void {
  try {
    if (value) window.localStorage.setItem(key, value);
    else window.localStorage.removeItem(key);
  } catch {
    // Storage can be blocked; the screen then has to be connected again after a reload.
  }
}

function readSession(): string | null {
  const fromHash = /session=([0-9a-f-]{36})/i.exec(window.location.hash)?.[1] ?? null;
  try {
    if (fromHash) window.sessionStorage.setItem(SESSION_KEY, fromHash);
    return fromHash ?? window.sessionStorage.getItem(SESSION_KEY);
  } catch {
    return fromHash;
  }
}

function readScreen(): IScreenCredentials | null {
  try {
    const raw = read(SCREEN_KEY);
    return raw ? (JSON.parse(raw) as IScreenCredentials) : null;
  } catch {
    return null;
  }
}

export type TDisplayConnection = "loading" | "pairing" | "pending" | "standby" | "connected";

/** The customer-facing screen: connects by code, by the cashier's tap, or by a remembered pairing, then follows the till live. */
export function useCustomerDisplay() {
  const [session, setSession] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [channel, setChannel] = useState<string | null>(null);
  const [screen, setScreen] = useState<IScreenCredentials | null>(null);
  const [claim, setClaim] = useState<{ code: string; claim: string } | null>(null);
  const [storeName, setStoreName] = useState("");
  const [shopCode, setShopCode] = useState<string | null>(null);
  const [taxMode, setTaxMode] = useState("inclusive");
  const [selfCheckout, setSelfCheckout] = useState(false);
  const [payModes, setPayModes] = useState<TDisplayPayMode[]>([]);
  const [shiftId, setShiftId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ enabled: boolean; served_by: string | null }>({ enabled: false, served_by: null });
  const [state, setState] = useState<IDisplayState>({ phase: "idle" });
  const [ready, setReady] = useState(false);
  const [pairError, setPairError] = useState<string | null>(null);
  const [pairing, setPairing] = useState(false);
  const [reconnecting, setReconnecting] = useState(false);
  const autoCode = useRef<string | null>(null);
  const byCode = useRef(false);
  const misses = useRef(0);
  const latestStamp = useRef(0);

  const accept = useCallback((next: IDisplayState) => {
    const stamp = next.sent_at ?? 0;
    if (stamp === 0 ? latestStamp.current !== 0 : stamp < latestStamp.current) return;
    latestStamp.current = Math.max(latestStamp.current, stamp);
    setState(next);
  }, []);

  const apply = useCallback((snapshot: Partial<IDisplaySnapshot>) => {
    if (snapshot.store_name !== undefined) setStoreName(snapshot.store_name);
    if (snapshot.shop_code !== undefined) setShopCode(snapshot.shop_code);
    if (snapshot.tax_pricing_mode) setTaxMode(snapshot.tax_pricing_mode);
    if (snapshot.self_checkout !== undefined) setSelfCheckout(snapshot.self_checkout);
    if (snapshot.pay_modes !== undefined) setPayModes(snapshot.pay_modes);
    if (snapshot.shift_id !== undefined) setShiftId(snapshot.shift_id);
    if (snapshot.feedback) setFeedback(snapshot.feedback);
    if (snapshot.state) accept(snapshot.state);
    if (snapshot.enrol) {
      write(SCREEN_KEY, JSON.stringify(snapshot.enrol));
      setScreen(snapshot.enrol);
    }
  }, [accept]);

  const tokenKey = scopedDisplayKey(TOKEN_KEY, session);
  const channelKey = scopedDisplayKey(CHANNEL_KEY, session);

  const attach = useCallback((result: IDisplayPairResult) => {
    if (!result.token || !result.channel) return;
    write(tokenKey, result.token);
    write(channelKey, result.channel);
    misses.current = 0;
    setToken(result.token);
    setChannel(result.channel);
    setClaim(null);
  }, [tokenKey, channelKey]);

  const lose = useCallback(() => {
    write(tokenKey, null);
    write(channelKey, null);
    write(SCREEN_KEY, null);
    setScreen(null);
    setToken(null);
    setChannel(null);
    setState({ phase: "idle" });
    latestStamp.current = 0;
    if (window.name === "shikaly-customer-screen") window.close();
  }, [tokenKey, channelKey]);

  const tokenRef = useRef<string | null>(token);
  useLayoutEffect(() => {
    tokenRef.current = token;
  });

  useEffect(() => {
    return listenDisplaySync(session, (message) => {
      if (message.type === "state") {
        if (tokenRef.current) accept(message.state);
      } else if (message.type === "close") {
        lose();
      } else if (message.type === "attach") {
        if (tokenRef.current !== message.token) attach({ status: "paired", token: message.token, channel: message.channel });
      }
    });
  }, [session, lose, accept, attach]);

  // Only a screen the till opened on this device says hello, and never while its code pairing is still in flight:
  // the code alone connects it, and a hello on top used to hand out a second token.
  useEffect(() => {
    if (!ready || !session || token || pairing || (byCode.current && !claim)) return;
    postDisplaySync(session, { type: "hello" });
    const timer = window.setInterval(() => postDisplaySync(session, { type: "hello" }), 2000);
    return () => window.clearInterval(timer);
  }, [ready, session, token, claim, pairing]);

  useEffect(() => {
    const scope = readSession();
    setSession(scope);
    setToken(read(scopedDisplayKey(TOKEN_KEY, scope)));
    setChannel(read(scopedDisplayKey(CHANNEL_KEY, scope)));
    setScreen(readScreen());
    const hashCode = /code=(\d{6})/.exec(window.location.hash)?.[1];
    if (hashCode) {
      autoCode.current = hashCode;
      byCode.current = true;
    }
    if (window.location.hash || window.location.search) window.history.replaceState(null, "", window.location.pathname);
    setReady(true);
  }, []);

  const pair = useCallback(
    async (code: string) => {
      setPairing(true);
      setPairError(null);
      try {
        const result = await pairDisplayRequest(code);
        if (result.status === "pending" && result.claim) setClaim({ code, claim: result.claim });
        else {
          attach(result);
          apply(result);
        }
      } catch {
        setPairError("That code didn't work. Check it on the till and try again.");
      } finally {
        setPairing(false);
      }
    },
    [attach, apply],
  );

  useEffect(() => {
    if (ready && autoCode.current && !token) {
      const code = autoCode.current;
      autoCode.current = null;
      void pair(code);
    }
  }, [ready, token, pair]);

  useEffect(() => {
    if (!claim) return;
    let cancelled = false;
    const timer = window.setInterval(() => {
      pairDisplayRequest(claim.code, claim.claim)
        .then((result) => {
          if (cancelled) return;
          if (result.status === "denied") {
            setClaim(null);
            setPairError("The cashier didn't allow this screen.");
          } else if (result.status === "paired") {
            attach(result);
            apply(result);
          }
        })
        .catch(() => {
          if (!cancelled) setClaim(null);
        });
    }, CLAIM_MS);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [claim, attach, apply]);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    const poll = () =>
      getDisplayStateRequest(token)
        .then((snapshot) => {
          if (cancelled) return;
          misses.current = 0;
          setReconnecting(false);
          apply(snapshot);
        })
        .catch((caught) => {
          if (cancelled) return;
          if (getErrorStatus(caught) === 404 && ++misses.current >= LOST_AFTER_MISSES) lose();
          else setReconnecting(true);
        });
    void poll();
    const timer = window.setInterval(poll, POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [token, apply, lose]);

  useEffect(() => {
    if (token || claim || !screen) return;
    let cancelled = false;
    const wait = () =>
      standbyDisplayRequest(screen.screen_id, screen.secret)
        .then((result) => {
          if (!cancelled && result.status === "attach") attach({ status: "paired", token: result.token, channel: result.channel });
        })
        .catch(() => {
          if (cancelled) return;
          write(SCREEN_KEY, null);
          setScreen(null);
        });
    void wait();
    const timer = window.setInterval(wait, POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [token, claim, screen, attach]);

  useEffect(() => {
    if (!token || !channel || CONFIG.REVERB.APP_KEY === "") return;
    const pusher = new Pusher(CONFIG.REVERB.APP_KEY, {
      cluster: "mt1",
      wsHost: CONFIG.REVERB.HOST,
      wsPort: CONFIG.REVERB.PORT,
      wssPort: CONFIG.REVERB.PORT,
      forceTLS: CONFIG.REVERB.SCHEME === "https",
      enabledTransports: ["ws", "wss"],
    });
    const subscription = pusher.subscribe(channel);
    subscription.bind("display.state", (payload: { state: IDisplayState }) => accept(payload.state));
    subscription.bind("display.closed", () => lose());
    return () => {
      pusher.unsubscribe(channel);
      pusher.disconnect();
    };
  }, [token, channel, accept, lose]);

  const submitFeedback = useCallback(
    async (body: IFeedbackSubmission) => {
      if (token) await submitFeedbackRequest(token, body);
    },
    [token],
  );

  const startCheckout = useCallback(
    async (revision: string): Promise<IDisplayCheckoutResult> => {
      if (!token) throw new Error("This screen is not connected.");
      return startDisplayCheckoutRequest(token, revision);
    },
    [token],
  );

  const connection: TDisplayConnection = !ready ? "loading" : token ? "connected" : claim ? "pending" : screen ? "standby" : "pairing";

  return { connection, reconnecting, storeName, shopCode, selfCheckout, payModes, startCheckout, shiftId, taxMode, state, feedback, submitFeedback, pair, pairing, pairError };
}
