"use client";

import {
  LoaderCircle,
  Mail,
  MessageSquareText,
  QrCode,
  Send,
} from "lucide-react";
import { useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { IPosSale, TReceiptChannel } from "@/interface";
import { normalizePhone } from "@/lib";
import { cn } from "@/lib/utils";

const CHANNELS: Record<
  TReceiptChannel,
  { label: string; icon: typeof Mail; placeholder: string; field: string }
> = {
  email: {
    label: "Email",
    icon: Mail,
    placeholder: "customer@example.com",
    field: "Customer's email",
  },
  sms: {
    label: "SMS",
    icon: MessageSquareText,
    placeholder: "024 123 4567",
    field: "Customer's phone",
  },
};

export interface ReceiptSharePanelProps {
  sale: IPosSale;
  /** Sends through Shikaly (needs the connection and a synced receipt). */
  onSend: (channel: TReceiptChannel, recipient: string) => void;
  sending?: boolean;
  /** "Receipt sent by SMS to …", once sent. */
  sentMessage?: string | null;
  canSendFromShikaly: boolean;
  /** The channels the backend allows; only these are offered. */
  channels: TReceiptChannel[];
  /** Focus target for the printer alert's "Send a digital receipt" action. */
  phoneRef?: React.RefObject<HTMLInputElement | null>;
  className?: string;
}

/** The digital receipt: pick email or SMS, type where it goes, send. */
export function ReceiptSharePanel({
  sale,
  onSend,
  sending,
  sentMessage,
  canSendFromShikaly,
  channels,
  phoneRef,
  className,
}: ReceiptSharePanelProps) {
  const fieldId = useId();
  const [picked, setPicked] = useState<TReceiptChannel | null>(null);
  const [value, setValue] = useState("");

  const offered = channels.filter(
    (channel): channel is TReceiptChannel => channel in CHANNELS,
  );
  const active = picked && offered.includes(picked) ? picked : offered[0];
  const meta = active ? CHANNELS[active] : null;
  const isEmail = active === "email";
  const phone = normalizePhone(value);
  const recipient = isEmail ? value.trim() : phone ? `+${phone}` : "";
  const valid = isEmail
    ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)
    : phone !== null;
  const invalid = value.trim().length > 0 && !valid;

  const submit = () => {
    if (!active || !valid || sending || !canSendFromShikaly) return;
    onSend(active, recipient);
  };

  return (
    <section
      aria-labelledby={`${fieldId}-title`}
      className={cn(
        "flex flex-col gap-4 rounded-[1.75rem] border-[1.5px] border-border bg-white p-5 shadow-[3px_3px_0_var(--ink)] sm:p-6 dark:bg-card",
        className,
      )}
    >
      <div>
        <h3
          id={`${fieldId}-title`}
          className="font-display text-xl font-extrabold tracking-tight"
        >
          Send the receipt
        </h3>
        <p className="text-xs text-stone">
          Email or text the customer a link to their receipt.
        </p>
      </div>

      {active && meta ? (
        <div className="flex flex-col gap-3">
          {offered.length > 1 && (
            <div
              role="radiogroup"
              aria-label="Send the receipt by"
              className="flex gap-1 rounded-[12px] border-[1.5px] border-border bg-sand/40 p-1"
            >
              {offered.map((channel) => {
                const Icon = CHANNELS[channel].icon;
                return (
                  <button
                    key={channel}
                    type="button"
                    role="radio"
                    aria-checked={active === channel}
                    onClick={() => {
                      setPicked(channel);
                      setValue("");
                    }}
                    className={cn(
                      "flex h-10 flex-1 items-center justify-center gap-2 rounded-[9px] text-sm font-bold transition-all",
                      active === channel
                        ? "border-[1.5px] border-ink bg-white text-ink shadow-[2px_2px_0_var(--ink)]"
                        : "border-[1.5px] border-transparent text-stone hover:text-ink",
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {CHANNELS[channel].label}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={fieldId}
              className="text-xs font-bold uppercase tracking-wider text-charcoal dark:text-foreground"
            >
              {meta.field}
            </label>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <Input
                ref={phoneRef}
                id={fieldId}
                type={isEmail ? "email" : "tel"}
                inputMode={isEmail ? "email" : "tel"}
                autoComplete="off"
                value={value}
                onChange={(event) => setValue(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    submit();
                  }
                }}
                placeholder={meta.placeholder}
                aria-invalid={invalid || undefined}
                aria-describedby={invalid ? `${fieldId}-error` : undefined}
                className={cn(
                  "h-12 w-full rounded-xl border-[1.5px] border-border bg-sand/30 px-4 text-base focus:border-ink focus:ring-0",
                  !isEmail && "font-mono",
                )}
              />
              <Button
                type="button"
                variant="forest"
                size="lg"
                disabled={!valid || sending || !canSendFromShikaly}
                onClick={submit}
                className="h-12 rounded-xl border-[1.5px] border-ink font-bold shadow-[2px_2px_0_var(--ink)] transition-all hover:-translate-y-0.5 active:translate-y-0 sm:px-6"
                icon={
                  sending ? (
                    <LoaderCircle
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Send className="size-4" aria-hidden="true" />
                  )
                }
              >
                {sending ? "Sending…" : "Send"}
              </Button>
            </div>
            {invalid && (
              <p
                id={`${fieldId}-error`}
                className="text-xs font-medium text-alert-ink"
              >
                {isEmail
                  ? "Enter a full email address."
                  : "Enter a full phone number, like 024 123 4567."}
              </p>
            )}
            {!canSendFromShikaly && (
              <p className="text-xs text-stone">
                Sending is available once this sale has synced.
              </p>
            )}
          </div>
        </div>
      ) : (
        <p className="rounded-xl bg-sand/40 px-4 py-3 text-sm text-stone">
          Emailing and texting receipts isn&apos;t set up yet. Print the receipt
          or let the customer scan the code below.
        </p>
      )}

      {sentMessage && (
        <p
          role="status"
          className="rounded-xl border border-mint-ink/20 bg-mint px-4 py-2.5 text-sm font-semibold text-mint-ink"
        >
          {sentMessage}
        </p>
      )}

      <div className="flex items-center gap-3.5 rounded-[12px] border-[1.5px] border-dashed border-charcoal/25 bg-sand/20 p-3.5">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-border bg-sand text-charcoal shadow-[1px_1px_0_var(--ink)]">
          <QrCode className="size-6" aria-hidden="true" />
        </span>
        <div className="min-w-0 text-xs">
          <p className="text-sm font-bold text-charcoal">Customer link</p>
          {sale.receipt_url ? (
            <p className="mt-0.5 break-all font-mono text-[11px] text-stone">
              {sale.receipt_url}
            </p>
          ) : (
            <p className="mt-0.5 text-stone">
              The link appears once this offline sale syncs.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
