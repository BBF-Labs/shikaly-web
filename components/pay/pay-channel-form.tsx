"use client";

import { CreditCard, Smartphone } from "lucide-react";

import { CardSchemeLogos, MobileMoneyNetworkLogos } from "./payment-method-logos";
import { useId, useState } from "react";

import { RequestErrorBanner } from "@/components/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { IPayCheckoutRequest, TPayChannel } from "@/interface";
import { cn } from "@/lib/utils";
import { isValidWalletNumber, MOMO_NETWORK_OPTIONS, normalizeWalletNumber } from "@/lib";

export interface PayChannelFormProps {
  channels: TPayChannel[];
  submitting: boolean;
  error: string | null;
  payLabel: string;
  onSubmit: (request: IPayCheckoutRequest) => void;
}

const CHANNEL_COPY: Record<TPayChannel, { label: string; hint: string }> = {
  card: { label: "Card", hint: "Pay on a secure card page" },
  mobile_money: { label: "Mobile money", hint: "Approve a prompt on your phone" },
};

export function PayChannelForm({ channels, submitting, error, payLabel, onSubmit }: PayChannelFormProps) {
  const phoneId = useId();
  const [picked, setPicked] = useState<TPayChannel | null>(null);
  const [network, setNetwork] = useState<string>(MOMO_NETWORK_OPTIONS[0].value);
  const [phone, setPhone] = useState("");
  const channel = picked && channels.includes(picked) ? picked : (channels[0] ?? null);
  const ready = channel === "card" || (channel === "mobile_money" && isValidWalletNumber(phone));

  if (!channel) {
    return <RequestErrorBanner error={{ title: "No payment method available", messages: ["Ask the store for a new payment link."] }} />;
  }

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (!ready) return;
        onSubmit(
          channel === "card"
            ? { channel }
            : { channel, customer_phone: normalizeWalletNumber(phone), network },
        );
      }}
    >
      <div role="radiogroup" aria-label="How to pay" className="grid grid-cols-1 gap-2.5">
        {channels.map((option) => {
          const active = channel === option;
          return (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setPicked(option)}
              className={cn(
                "flex min-w-0 items-center gap-3 rounded-[12px] border-[1.5px] px-4 py-3.5 text-left transition-[transform,box-shadow,border-color] duration-150 hover:-translate-y-0.5 motion-reduce:transition-none",
                active
                  ? "border-ink bg-sand/60 shadow-[3px_3px_0_var(--ink)] dark:bg-muted/30"
                  : "border-border bg-white dark:bg-card",
              )}
            >
              <span className={cn("grid size-10 shrink-0 place-items-center rounded-[10px]", active ? "bg-forest text-white" : "bg-sand text-charcoal dark:bg-muted")}>
                {option === "card" ? <CreditCard className="size-5" aria-hidden="true" /> : <Smartphone className="size-5" aria-hidden="true" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold">{CHANNEL_COPY[option].label}</span>
                <span className="block truncate text-xs text-stone">{CHANNEL_COPY[option].hint}</span>
              </span>
              {option === "card" ? <CardSchemeLogos /> : <MobileMoneyNetworkLogos />}
            </button>
          );
        })}
      </div>

      {channel === "mobile_money" && (
        <div className="flex flex-col gap-3">
          <div
            role="radiogroup"
            aria-label="Mobile money network"
            className="flex items-center gap-1 rounded-[12px] border-[1.5px] border-border bg-white p-1 dark:bg-card"
          >
            {MOMO_NETWORK_OPTIONS.map((option) => (
              <Button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={network === option.value}
                variant={network === option.value ? "forest" : "ghost"}
                size="sm"
                onClick={() => setNetwork(option.value)}
                className="h-9 flex-1 rounded-[8px] px-3 text-xs font-semibold"
              >
                {option.label}
              </Button>
            ))}
          </div>
          <label htmlFor={phoneId} className="text-sm font-semibold">
            Mobile money number
          </label>
          <Input
            id={phoneId}
            type="tel"
            inputMode="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            autoComplete="tel"
            placeholder="e.g. 024 123 4567"
            className="h-12 rounded-[12px] font-mono text-base tracking-wide"
          />
        </div>
      )}

      <RequestErrorBanner error={error ? { title: "We couldn't start the payment", messages: [error] } : null} />

      <Button type="submit" variant="accent" pending={submitting} disabled={!ready} className="h-12 rounded-[12px]">
        {payLabel}
      </Button>
    </form>
  );
}
