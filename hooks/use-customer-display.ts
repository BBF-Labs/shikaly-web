"use client";

import Pusher from "pusher-js";
import { useCallback, useEffect, useRef, useState } from "react";

import type { IDisplayPairResult, IDisplaySnapshot, IDisplayState, IFeedbackSubmission } from "@/interface";
import { getErrorStatus, listenDisplaySync, postDisplaySync } from "@/lib";
import { getDisplayStateRequest, pairDisplayRequest, standbyDisplayRequest, submitFeedbackRequest } from "@/services/display.service";
import { CONFIG } from "@/utils/config";

const TOKEN_KEY = "shikaly_display_token";
const CHANNEL_KEY = "shikaly_display_channel";
const SCREEN_KEY = "shikaly_display_screen";
const POLL_MS = 3000;
const CLAIM_MS = 2000;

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
  const [token, setToken] = useState<string | null>(null);
  const [channel, setChannel] = useState<string | null>(null);
  const [screen, setScreen] = useState<IScreenCredentials | null>(null);
  const [claim, setClaim] = useState<{ code: string; claim: string } | null>(null);
  const [storeName, setStoreName] = useState("");
  const [shopCode, setShopCode] = useState<string | null>(null);
  const [taxMode, setTaxMode] = useState("inclusive");
  const [selfCheckout, setSelfCheckout] = useState(false);
  const [shiftId, setShiftId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ enabled: boolean; served_by: string | null }>({ enabled: false, served_by: null });
  const [state, setState] = useState<IDisplayState>({ phase: "idle" });
  const [ready, setReady] = useState(false);
  const [pairError, setPairError] = useState<string | null>(null);
  const [pairing, setPairing] = useState(false);
  const [reconnecting, setReconnecting] = useState(false);
  const autoCode = useRef<string | null>(null);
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
    if (snapshot.shift_id !== undefined) setShiftId(snapshot.shift_id);
    if (snapshot.feedback) setFeedback(snapshot.feedback);
    if (snapshot.state) accept(snapshot.state);
    if (snapshot.enrol) {
      write(SCREEN_KEY, JSON.stringify(snapshot.enrol));
      setScreen(snapshot.enrol);
    }
  }, [accept]);

  const attach = useCallback((result: IDisplayPairResult) => {
    if (!result.token || !result.channel) return;
    write(TOKEN_KEY, result.token);
    write(CHANNEL_KEY, result.channel);
    setToken(result.token);
    setChannel(result.channel);
    setClaim(null);
  }, []);

  const lose = useCallback(() => {
    write(TOKEN_KEY, null);
    write(CHANNEL_KEY, null);
    write(SCREEN_KEY, null);
    setScreen(null);
    setToken(null);
    setChannel(null);
    setState({ phase: "idle" });
    latestStamp.current = 0;
    if (window.name === "shikaly-customer-screen") window.close();
  }, []);

  const tokenRef = useRef<string | null>(token);
  tokenRef.current = token;

  useEffect(() => {
    return listenDisplaySync((message) => {
      if (message.type === "state") {
        if (tokenRef.current) accept(message.state);
      } else if (message.type === "close") {
        lose();
      } else if (message.type === "attach") {
        if (!tokenRef.current) {
          write(TOKEN_KEY, message.token);
          write(CHANNEL_KEY, message.channel);
          setToken(message.token);
          setChannel(message.channel);
          setClaim(null);
        }
      }
    });
  }, [lose, accept]);

  useEffect(() => {
    if (!ready || token || claim) return;
    postDisplaySync({ type: "hello" });
    const timer = window.setInterval(() => postDisplaySync({ type: "hello" }), 2000);
    return () => window.clearInterval(timer);
  }, [ready, token, claim]);

  useEffect(() => {
    setToken(read(TOKEN_KEY));
    setChannel(read(CHANNEL_KEY));
    setScreen(readScreen());
    const hashCode = /code=(\d{6})/.exec(window.location.hash)?.[1];
    if (hashCode) {
      autoCode.current = hashCode;
      window.history.replaceState(null, "", window.location.pathname);
    }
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
          setReconnecting(false);
          apply(snapshot);
        })
        .catch((caught) => {
          if (cancelled) return;
          if (getErrorStatus(caught) === 404) lose();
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

  const connection: TDisplayConnection = !ready ? "loading" : token ? "connected" : claim ? "pending" : screen ? "standby" : "pairing";

  return { connection, reconnecting, storeName, shopCode, selfCheckout, shiftId, taxMode, state, feedback, submitFeedback, pair, pairing, pairError };
}
