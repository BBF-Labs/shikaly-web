"use client";

import { useEffect } from "react";

import type { TPaperWidthMm } from "@/interface";

import { usePairedDevice } from "./use-paired-device";
import { useSyncDeviceQuery } from "./use-sync";

const DEFAULT_PAPER_WIDTH_MM: TPaperWidthMm = 80;

// The paper width this browser's till prints receipts on: the device's setting from the backend,
// remembered on the pairing so it still applies offline; 80 mm when the browser isn't a till.
export function useTillPaperWidth(): TPaperWidthMm {
  const [pairedDevice, setPairedDevice] = usePairedDevice();
  const device = useSyncDeviceQuery(pairedDevice?.device_id ?? "", Boolean(pairedDevice));
  const remote = device.data?.paper_width_mm;

  useEffect(() => {
    if (pairedDevice && (remote === 58 || remote === 80) && pairedDevice.paper_width_mm !== remote) {
      setPairedDevice({ ...pairedDevice, paper_width_mm: remote });
    }
  }, [pairedDevice, remote, setPairedDevice]);

  const width = remote ?? pairedDevice?.paper_width_mm;
  return width === 58 ? 58 : DEFAULT_PAPER_WIDTH_MM;
}
