"use client";

import { MessageCircle, MessageSquareText, QrCode, Send } from "lucide-react";
import { useId, useState } from "react";

import type { IPosSale, TReceiptChannel } from "@/interface";
import { normalizePhone, receiptMessage, smsLink, whatsAppLink } from "@/lib";
import { cn, formatGHS } from "@/lib/utils";

export interface ReceiptSharePanelProps {
  sale: IPosSale;
  /** Sends from Shikaly's own number (needs the connection and a synced receipt). */
  onSend: (channel: TReceiptChannel, recipient: string) => void;
  sending?: boolean;
  /** "Receipt sent by SMS to …", once sent. */
  sentMessage?: string | null;
  canSendFromShikaly: boolean;
  /** Focus target for the printer alert's "Send a digital receipt" action. */
  phoneRef?: React.RefObject<HTMLInputElement | null>;
  className?: string;
}

const LINK_BUTTON =
  "pressable inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold outline-none focus-visible:ring-4";

/** The digital receipt: WhatsApp or SMS from this device, Shikaly's sender, or a link to show. */
export function ReceiptSharePanel({
  sale,
  onSend,
  sending,
  sentMessage,
  canSendFromShikaly,
  phoneRef,
  className,
}: ReceiptSharePanelProps) {
  const phoneId = useId();
  const [phone, setPhone] = useState("");
  const normalized = normalizePhone(phone);
  const message = receiptMessage(sale, formatGHS);
  const phoneInvalid = phone.trim().length > 0 && !normalized;

  return (
    <section aria-labelledby={`${phoneId}-title`} className={cn("flex flex-col gap-3 rounded-[1.5rem] bg-white p-4 ring-1 ring-charcoal/5", className)}>
      <h3 id={`${phoneId}-title`} className="font-display text-lg font-extrabold tracking-tight">
        Digital receipt
      </h3>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={phoneId} className="text-sm font-semibold">
          Customer&apos;s phone
        </label>
        <input
          ref={phoneRef}
          id={phoneId}
          type="tel"
          inputMode="tel"
          autoComplete="off"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          placeholder="024 123 4567"
          aria-invalid={phoneInvalid || undefined}
          aria-describedby={phoneInvalid ? `${phoneId}-error` : undefined}
          className="h-12 w-full rounded-xl bg-cream px-3.5 text-base ring-1 ring-charcoal/10 outline-none focus-visible:ring-2 focus-visible:ring-ember aria-invalid:ring-2 aria-invalid:ring-alert-ink/70"
        />
        {phoneInvalid && (
          <p id={`${phoneId}-error`} className="text-xs text-alert-ink">
            Enter a full phone number, like 024 123 4567.
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <a
          href={whatsAppLink(normalized, message)}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(LINK_BUTTON, "bg-forest text-white hover:bg-forest-raised focus-visible:ring-forest/30")}
        >
          <MessageCircle className="size-4" aria-hidden="true" />
          WhatsApp
        </a>
        <a
          href={smsLink(normalized, message)}
          className={cn(LINK_BUTTON, "bg-charcoal text-white hover:bg-charcoal/90 focus-visible:ring-charcoal/25")}
        >
          <MessageSquareText className="size-4" aria-hidden="true" />
          SMS
        </a>
      </div>
      {canSendFromShikaly && (
        <button
          type="button"
          disabled={!normalized || sending}
          onClick={() => normalized && onSend("sms", `+${normalized}`)}
          className={cn(LINK_BUTTON, "w-full flex-none bg-sand text-charcoal hover:bg-ember-soft focus-visible:ring-ember/30 disabled:opacity-50")}
        >
          <Send className="size-4" aria-hidden="true" />
          {sending ? "Sending…" : "Text it from Shikaly instead"}
        </button>
      )}
      {sentMessage && (
        <p role="status" className="rounded-xl bg-mint px-3 py-2 text-sm font-semibold text-mint-ink">
          {sentMessage}
        </p>
      )}

      <div className="flex items-center gap-3 rounded-2xl border-[1.5px] border-dashed border-charcoal/20 p-3">
        <span className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-sand text-charcoal">
          <QrCode className="size-9" aria-hidden="true" />
        </span>
        <div className="min-w-0 text-xs">
          <p className="font-semibold text-charcoal">Show the link</p>
          {sale.receipt_url ? (
            <p className="break-all text-stone">{sale.receipt_url}</p>
          ) : (
            <p className="text-stone">The link appears once this offline sale syncs.</p>
          )}
        </div>
      </div>
    </section>
  );
}
