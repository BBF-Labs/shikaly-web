"use client";

import { CreditCard, Smartphone } from "lucide-react";
import { useId, useState } from "react";

import { RequestErrorBanner } from "@/components/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { IPayCheckoutRequest, TPayChannel } from "@/interface";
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
      {channels.length > 1 && (
        <div role="radiogroup" aria-label="How to pay" className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {channels.map((option) => (
            <Button
              key={option}
              type="button"
              role="radio"
              aria-checked={channel === option}
              variant={channel === option ? "forest" : "outline"}
              onClick={() => setPicked(option)}
              className="h-auto flex-col items-start gap-0.5 rounded-[12px] px-4 py-3 text-left"
            >
              <span className="flex items-center gap-2 text-sm font-bold">
                {option === "card" ? <CreditCard className="size-4" aria-hidden="true" /> : <Smartphone className="size-4" aria-hidden="true" />}
                {CHANNEL_COPY[option].label}
              </span>
              <span className="text-xs font-normal opacity-80">{CHANNEL_COPY[option].hint}</span>
            </Button>
          ))}
        </div>
      )}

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
