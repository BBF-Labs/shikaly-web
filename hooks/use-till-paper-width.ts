"use client";

import { useEffect } from "react";

import type { TPaperWidthMm } from "@/interface";
import { useTillStore } from "@/lib";

import { useSyncDeviceQuery } from "./use-sync";
import { useTillIdentity } from "./use-till";

const DEFAULT_PAPER_WIDTH_MM: TPaperWidthMm = 80;

// The paper width this browser's till prints receipts on: the device's setting from the backend,
// remembered on the till identity so it still applies offline; 80 mm when the browser isn't a till.
export function useTillPaperWidth(): TPaperWidthMm {
  const { identity } = useTillIdentity();
  const updateIdentity = useTillStore((state) => state.update);
  const device = useSyncDeviceQuery(identity?.device_id ?? "", Boolean(identity));
  const remote = device.data?.paper_width_mm;

  useEffect(() => {
    if (identity && (remote === 58 || remote === 80) && identity.paper_width_mm !== remote) {
      void updateIdentity({ paper_width_mm: remote });
    }
  }, [identity, remote, updateIdentity]);

  const width = remote ?? identity?.paper_width_mm;
  return width === 58 ? 58 : DEFAULT_PAPER_WIDTH_MM;
}
