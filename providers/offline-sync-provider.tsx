"use client";

import { usePathname } from "next/navigation";

import { useOfflineSync } from "@/hooks/use-offline-sync";
import { isTillSyncPath } from "@/lib";

export function OfflineSyncProvider({ children }: { children: React.ReactNode }) {
  useOfflineSync(isTillSyncPath(usePathname()));
  return children;
}
