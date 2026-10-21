"use client";

import { Check, ShieldCheck } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import type { IPaymentProviderRef } from "@/interface";
import { cn } from "@/lib/utils";

export interface PaymentProviderCardProps {
  providers: IPaymentProviderRef[];
  integratedOn: boolean;
  verified: boolean;
  saving: boolean;
  onSave: (providerCode: string) => void;
  onStartVerification: () => void;
}

const CHANNEL_LABELS: Record<string, string> = {
  card: "Card",
  mobile_money: "MoMo",
  bank_transfer: "Bank transfer",
};

export function PaymentProviderCard({ providers, integratedOn, verified, saving, onSave, onStartVerification }: PaymentProviderCardProps) {
  const [picked, setPicked] = useState<string | null>(null);
  const selected = providers.find((provider) => provider.code === picked) ?? providers[0] ?? null;

  return (
    <section className="flex flex-col gap-5 rounded-[1.25rem] border-[1.5px] border-border bg-white p-5 shadow-[3px_3px_0_var(--ink)] dark:bg-card sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg font-extrabold">How customers pay you</h2>
          <p className="text-sm text-stone">Choose who processes card and MoMo payments for your shop.</p>
        </div>
        {integratedOn && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-mint px-3 py-1 text-xs font-bold text-mint-ink">
            <Check className="size-3.5" aria-hidden="true" />
            Card and MoMo on
          </span>
        )}
      </div>

      <div role="radiogroup" aria-label="Payment provider" className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {providers.map((provider) => {
          const active = selected?.code === provider.code;
          return (
            <button
              key={provider.code}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setPicked(provider.code)}
              className={cn(
                "flex min-w-0 flex-col gap-1 rounded-[12px] border-[1.5px] px-4 py-3 text-left transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5 motion-reduce:transition-none",
                active ? "border-ink bg-sand/60 shadow-[3px_3px_0_var(--ink)] dark:bg-muted/30" : "border-border bg-white dark:bg-card",
              )}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="truncate text-sm font-bold">{provider.name}</span>
                {provider.badge && <span className="shrink-0 rounded-full bg-sand px-2 py-0.5 text-[10px] font-bold dark:bg-muted">{provider.badge}</span>}
              </span>
              <span className="truncate text-xs text-stone">
                {provider.supported_channels.map((channel) => CHANNEL_LABELS[channel] ?? channel).join(" · ")}
                {provider.fee ? ` · ${provider.fee}` : ""}
              </span>
            </button>
          );
        })}
      </div>

      {verified ? (
        <Button type="button" variant="forest" className="h-12 w-full rounded-[12px] sm:w-fit" pending={saving} disabled={!selected} onClick={() => selected && onSave(selected.code)}>
          {integratedOn ? "Save provider" : `Turn on card and MoMo with ${selected?.name ?? "this provider"}`}
        </Button>
      ) : (
        <div className="flex flex-col gap-3 rounded-[12px] bg-sand/60 p-4 dark:bg-muted/20 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex min-w-0 items-start gap-2 text-sm">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-ember" aria-hidden="true" />
            <span>Verify your business first. It only takes a few minutes and unlocks card and MoMo payments.</span>
          </p>
          <Button type="button" variant="accent" className="h-11 shrink-0 rounded-[12px]" onClick={onStartVerification}>
            Start verification
          </Button>
        </div>
      )}
    </section>
  );
}
