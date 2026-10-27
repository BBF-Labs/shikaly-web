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
  mobile_money: { label: "Mobile money", hint: "Approve on your phone" },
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
      <h2 className="text-2xl font-semibold tracking-[-0.02em]">How would you like to pay?</h2>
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
                "flex min-w-0 items-center gap-3 rounded-[1.25rem] px-4 py-4 text-left outline-none transition-[transform,background-color] duration-150 focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30 active:scale-[0.97] motion-reduce:transition-none",
                active ? "bg-(--lp-ember) text-(--lp-ember-ink)" : "bg-(--lp-raise) text-(--lp-ink) hover:bg-(--lp-black)",
              )}
            >
              <span className={cn("grid size-11 shrink-0 place-items-center rounded-full", active ? "bg-(--lp-ink) text-(--lp-bg)" : "bg-(--lp-surface) text-(--lp-ink)")}>
                {option === "card" ? <CreditCard className="size-5" aria-hidden="true" /> : <Smartphone className="size-5" aria-hidden="true" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-base font-semibold">{CHANNEL_COPY[option].label}</span>
                <span className={cn("block text-sm leading-snug", active ? "text-(--lp-ember-ink)/80" : "text-(--lp-muted)")}>{CHANNEL_COPY[option].hint}</span>
              </span>
              <span className="hidden shrink-0 sm:block">{option === "card" ? <CardSchemeLogos /> : <MobileMoneyNetworkLogos />}</span>
            </button>
          );
        })}
      </div>

      {channel === "mobile_money" && (
        <div className="flex flex-col gap-3">
          <div
            role="radiogroup"
            aria-label="Mobile money network"
            className="flex items-center gap-1 rounded-full bg-(--lp-raise) p-1"
          >
            {MOMO_NETWORK_OPTIONS.map((option) => (
              <Button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={network === option.value}
                variant={network === option.value ? "dark" : "ghost"}
                size="sm"
                onClick={() => setNetwork(option.value)}
                className="h-12 flex-1 px-3 text-sm font-semibold"
              >
                {option.label}
              </Button>
            ))}
          </div>
          <label htmlFor={phoneId} className="text-[0.9375rem] font-semibold">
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
            className="h-14 rounded-full px-5 font-mono text-base"
          />
        </div>
      )}

      <RequestErrorBanner error={error ? { title: "We couldn't start the payment", messages: [error] } : null} />

      <Button type="submit" variant="accent" pending={submitting} disabled={!ready} className="h-14 w-full text-base">
        {payLabel}
      </Button>
    </form>
  );
}
