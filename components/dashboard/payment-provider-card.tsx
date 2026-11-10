"use client";

import { Check, ShieldCheck } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import type { IPaymentProviderRef } from "@/interface";
import { cn } from "@/lib/utils";

export interface PaymentProviderCardProps {
  providers: IPaymentProviderRef[];
  currentProviderCode: string | null;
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
  apple_pay: "Apple Pay",
  google_pay: "Google Pay",
  ussd: "USSD",
  qr: "QR",
};

function channelSummary(provider: IPaymentProviderRef): string {
  const channels = provider.supported_channels
    .map((channel) => CHANNEL_LABELS[channel] ?? channel.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()))
    .join(" · ");
  return provider.fee ? `${channels} · ${provider.fee}` : channels;
}

export function PaymentProviderCard({
  providers,
  currentProviderCode,
  integratedOn,
  verified,
  saving,
  onSave,
  onStartVerification,
}: PaymentProviderCardProps) {
  const [picked, setPicked] = useState<string | null>(null);
  const [changing, setChanging] = useState(false);
  const [savedCode, setSavedCode] = useState(currentProviderCode);
  const current = integratedOn ? (providers.find((provider) => provider.code === currentProviderCode) ?? null) : null;
  const selected = providers.find((provider) => provider.code === picked) ?? current ?? providers[0] ?? null;

  if (savedCode !== currentProviderCode) {
    setSavedCode(currentProviderCode);
    setChanging(false);
    setPicked(null);
  }

  if (current && !changing) {
    return (
      <section className="flex flex-col gap-4 rounded-[1.25rem] bg-(--lp-surface) p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold tracking-tight">How customers pay you</h2>
            <p className="text-sm text-(--lp-muted)">Card and MoMo payments are processed by the provider below.</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-(--lp-mint) px-3 py-1 text-sm font-medium text-(--lp-mint-ink)">
            <Check className="size-3.5" aria-hidden="true" />
            Card and MoMo on
          </span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[1rem] bg-(--lp-bg) px-4 py-3">
          <div className="min-w-0">
            <p className="truncate text-[0.9375rem] font-semibold">{current.name}</p>
            <p className="truncate text-sm text-(--lp-muted)">{channelSummary(current)}</p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={() => setChanging(true)}>
            Change
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-4 rounded-[1.25rem] bg-(--lp-surface) p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold tracking-tight">How customers pay you</h2>
          <p className="text-sm text-(--lp-muted)">Choose who processes card and MoMo payments for your shop.</p>
        </div>
        {integratedOn && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-(--lp-mint) px-3 py-1 text-sm font-medium text-(--lp-mint-ink)">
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
                "flex min-w-0 cursor-pointer flex-col gap-1 rounded-[1rem] px-4 py-3 text-left outline-none transition-[background-color,transform] duration-150 active:scale-[0.98] focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30",
                active ? "bg-(--lp-ink) text-(--lp-bg)" : "bg-(--lp-bg) hover:bg-(--lp-raise)",
              )}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="truncate text-[0.9375rem] font-semibold">{provider.name}</span>
                {provider.badge && <span className="shrink-0 rounded-full bg-(--lp-ember) px-2 py-0.5 text-xs font-medium text-(--lp-ember-ink)">{provider.badge}</span>}
              </span>
              <span className={cn("truncate text-sm", active ? "opacity-75" : "text-(--lp-muted)")}>
                {channelSummary(provider)}
              </span>
            </button>
          );
        })}
      </div>

      {verified ? (
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="dark"
            className="h-12 w-full rounded-full px-6 text-base sm:w-fit"
            pending={saving}
            disabled={!selected || (current !== null && selected.code === current.code)}
            onClick={() => selected && onSave(selected.code)}
          >
            {current ? `Switch to ${selected?.name ?? "this provider"}` : `Turn on card and MoMo with ${selected?.name ?? "this provider"}`}
          </Button>
          {current ? (
            <Button
              type="button"
              variant="outline"
              className="h-12 w-full rounded-full px-6 text-base sm:w-fit"
              disabled={saving}
              onClick={() => {
                setChanging(false);
                setPicked(null);
              }}
            >
              Keep {current.name}
            </Button>
          ) : null}
        </div>
      ) : (
        <div className="flex flex-col gap-3 rounded-[1rem] bg-(--lp-bg) p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex min-w-0 items-start gap-2 text-sm">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-(--lp-ember)" aria-hidden="true" />
            <span>Verify your business first. It only takes a few minutes and unlocks card and MoMo payments.</span>
          </p>
          <Button type="button" variant="dark" className="h-11 shrink-0 rounded-full px-5" onClick={onStartVerification}>
            Start verification
          </Button>
        </div>
      )}
    </section>
  );
}
