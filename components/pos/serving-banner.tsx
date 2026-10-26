"use client";

import { ShieldAlert, ShieldCheck, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";

export interface ServingBannerProps {
  name: string | null;
  phone: string | null;
  source: "phone" | "counter_screen" | "till";
  needsPharmacist: boolean;
  approved: boolean;
  canApprove: boolean;
  approving: boolean;
  onApprove: () => void;
  onPutBack: () => void;
}

/** Shown above the sale while a customer's shared cart is being served. */
export function ServingBanner({ name, phone, source, needsPharmacist, approved, canApprove, approving, onApprove, onPutBack }: ServingBannerProps) {
  const who = name || phone || "A customer";
  const where = source === "phone" ? "their phone" : "the counter screen";

  return (
    <div role="region" aria-label="Customer cart" className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border bg-card px-4 py-2 print:hidden dark:bg-card">
      <p className="flex min-w-0 items-center gap-2 text-sm font-semibold">
        <UserRound className="size-4 shrink-0 text-ember" aria-hidden="true" />
        <span className="truncate">
          Serving {who}
          {source !== "till" ? `. They can keep changing this on ${where}.` : ""}
        </span>
      </p>
      <div className="flex items-center gap-2">
        {needsPharmacist && approved && (
          <span className="flex items-center gap-1.5 rounded-full bg-mint/30 px-3 py-1 text-xs font-semibold text-(--lp-ink)">
            <ShieldCheck className="size-4" aria-hidden="true" />
            Pharmacist approved
          </span>
        )}
        {needsPharmacist && !approved && (
          <>
            <span className="flex items-center gap-1.5 rounded-full bg-alert-soft px-3 py-1 text-xs font-semibold text-alert-ink">
              <ShieldAlert className="size-4" aria-hidden="true" />
              Needs a pharmacist
            </span>
            {canApprove && (
              <Button type="button" size="sm" variant="forest" pending={approving} onClick={onApprove} className="h-9 rounded-full">
                Approve
              </Button>
            )}
          </>
        )}
        {source !== "till" && (
          <Button type="button" size="sm" variant="outline" onClick={onPutBack} className="h-9 rounded-full">
            Put back on waiting list
          </Button>
        )}
      </div>
    </div>
  );
}
