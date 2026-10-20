"use client";

import { useEffect } from "react";

import { useAsRef } from "@/hooks/use-as-ref";
import { useRealtimeSnapshot } from "@/hooks/use-realtime";
import type { IPaymentUpdateBroadcast } from "@/interface";
import { deviceChannelName, PAYMENT_UPDATED_EVENT, parsePaymentUpdateBroadcast } from "@/lib";

export function usePaymentUpdates(
  deviceId: string | null | undefined,
  onUpdate: (update: IPaymentUpdateBroadcast) => void,
): void {
  const { client } = useRealtimeSnapshot();
  const onUpdateRef = useAsRef(onUpdate);

  useEffect(() => {
    if (!client || !deviceId) return;
    const name = deviceChannelName(deviceId);
    client.private(name).listen(PAYMENT_UPDATED_EVENT, (payload: unknown) => {
      const update = parsePaymentUpdateBroadcast(payload);
      if (update) onUpdateRef.current(update);
    });
    return () => client.leave(name);
  }, [client, deviceId, onUpdateRef]);
}
