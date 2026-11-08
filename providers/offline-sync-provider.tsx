"use client";

import { usePathname } from "next/navigation";

import { useOfflineSync } from "@/hooks/use-offline-sync";
import { isCustomerFacingPath } from "@/lib";

export function OfflineSyncProvider({ children }: { children: React.ReactNode }) {
  useOfflineSync(!isCustomerFacingPath(usePathname()));
  return children;
}
