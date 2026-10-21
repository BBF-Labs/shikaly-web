"use client";

import { usePathname } from "next/navigation";

import { useRealtime } from "@/hooks/use-realtime";
import { isCustomerFacingPath } from "@/lib";

export function RealtimeProvider({ children }: { children: React.ReactNode }) {
  useRealtime(!isCustomerFacingPath(usePathname()));
  return children;
}
