"use client";

import Pusher from "pusher-js";
import { useCallback, useEffect, useState } from "react";

import type { IDisplayState } from "@/interface";
import { getDisplayStateRequest, pairDisplayRequest } from "@/services/display.service";
import { CONFIG } from "@/utils/config";

const TOKEN_KEY = "shikaly_display_token";
const CHANNEL_KEY = "shikaly_display_channel";
const POLL_MS = 3000;

function readToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function readChannel(): string | null {
  try {
    return window.localStorage.getItem(CHANNEL_KEY);
  } catch {
    return null;
  }
}

function writeToken(token: string | null, channel: string | null = null): void {
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
    if (channel) window.localStorage.setItem(CHANNEL_KEY, channel);
    else window.localStorage.removeItem(CHANNEL_KEY);
  } catch {
    // Storage can be blocked; the screen then has to be paired again after a reload.
  }
}

/** The customer-facing screen: pairs with a code, then follows the till live. */
export function useCustomerDisplay() {
  const [token, setToken] = useState<string | null>(null);
  const [channel, setChannel] = useState<string | null>(null);
  const [storeName, setStoreName] = useState("");
  const [state, setState] = useState<IDisplayState>({ phase: "idle" });
  const [ready, setReady] = useState(false);
  const [pairError, setPairError] = useState<string | null>(null);
  const [pairing, setPairing] = useState(false);

  useEffect(() => {
    setToken(readToken());
    setChannel(readChannel());
    setReady(true);
  }, []);

  const apply = useCallback((snapshot: { store_name: string; state: IDisplayState }) => {
    setStoreName(snapshot.store_name);
    setState(snapshot.state);
  }, []);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    const poll = () =>
      getDisplayStateRequest(token)
        .then((snapshot) => {
          if (!cancelled) apply(snapshot);
        })
        .catch(() => {
          if (cancelled) return;
          writeToken(null);
          setToken(null);
          setChannel(null);
        });
    void poll();
    const timer = window.setInterval(poll, POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [token, apply]);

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
    pusher.subscribe(channel).bind("display.state", (payload: { state: IDisplayState }) => setState(payload.state));
    return () => {
      pusher.unsubscribe(channel);
      pusher.disconnect();
    };
  }, [token, channel]);

  const pair = useCallback(async (code: string) => {
    setPairing(true);
    setPairError(null);
    try {
      const result = await pairDisplayRequest(code);
      writeToken(result.token, result.channel);
      setToken(result.token);
      setChannel(result.channel);
      apply(result);
    } catch {
      setPairError("That code didn't work. Check it on the till and try again.");
    } finally {
      setPairing(false);
    }
  }, [apply]);

  const disconnect = useCallback(() => {
    writeToken(null);
    setToken(null);
    setChannel(null);
    setState({ phase: "idle" });
  }, []);

  return { ready, paired: !!token, storeName, state, pair, pairing, pairError, disconnect };
}
