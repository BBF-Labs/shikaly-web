"use client";

import { Mail, MessageCircle, MessageSquareText, QrCode } from "lucide-react";
import { useId, useState } from "react";

import type { IPosSale, TReceiptChannel } from "@/interface";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { normalizePhone, receiptMessage, whatsAppLink } from "@/lib";
import { cn } from "@/lib/utils";
import { useBusinessCurrency } from "@/hooks/use-business-currency";

export interface ReceiptSharePanelProps {
  sale: IPosSale;
  /** Sends from Shikaly's own number (needs the connection and a synced receipt). */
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

/** The digital receipt: WhatsApp or SMS from this device, Shikaly's sender, or a link to show. */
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
  const { format: formatPrice } = useBusinessCurrency();
  const phoneId = useId();
  const [phone, setPhone] = useState("");
  const emailId = useId();
  const [email, setEmail] = useState("");
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const wantsPhone = channels.includes("whatsapp") || channels.includes("sms");
  const normalized = normalizePhone(phone);
  const message = receiptMessage(sale, formatPrice);
  const phoneInvalid = phone.trim().length > 0 && !normalized;

  return (
    <section
      aria-labelledby={`${phoneId}-title`}
      className={cn(
        "flex flex-col gap-4 rounded-[1.75rem] bg-white p-5 sm:p-6 border-[1.5px] border-border shadow-[3px_3px_0_var(--ink)] dark:bg-card dark:border-border",
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <div>
          <h3
            id={`${phoneId}-title`}
            className="font-display text-xl font-extrabold tracking-tight"
          >
            Digital receipt
          </h3>
          <p className="text-xs text-stone">
            Share receipt with the customer instantly via messaging or QR code.
          </p>
        </div>
      </div>

      {wantsPhone && (
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={phoneId}
            className="text-xs font-bold uppercase tracking-wider text-charcoal dark:text-foreground"
          >
            Customer&apos;s phone
          </label>
          <Input
            ref={phoneRef}
            id={phoneId}
            type="tel"
            inputMode="tel"
            autoComplete="off"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="e.g. 024 123 4567"
            aria-invalid={phoneInvalid || undefined}
            aria-describedby={phoneInvalid ? `${phoneId}-error` : undefined}
            className="h-13 w-full rounded-xl border-[1.5px] border-border bg-sand/30 px-4 text-base font-mono focus:border-ink focus:ring-0"
          />
          {phoneInvalid && (
            <p
              id={`${phoneId}-error`}
              className="text-xs font-medium text-alert-ink"
            >
              Enter a full phone number, like 024 123 4567.
            </p>
          )}
        </div>
      )}

      <div className="flex flex-col gap-2.5 sm:flex-row">
        {channels.includes("whatsapp") && (
          <ButtonLink
            href={whatsAppLink(normalized, message)}
            target="_blank"
            rel="noopener noreferrer"
            size="lg"
            className="h-12 flex-1 rounded-xl bg-forest text-white border-[1.5px] border-ink shadow-[2px_2px_0_var(--ink)] font-bold hover:bg-forest/90 hover:-translate-y-0.5 active:translate-y-0 transition-all"
            icon={<MessageCircle className="size-4.5" aria-hidden="true" />}
          >
            WhatsApp
          </ButtonLink>
        )}
        {channels.includes("sms") && (
          <Button
            type="button"
            size="lg"
            variant="dark"
            disabled={!normalized || sending || !canSendFromShikaly}
            onClick={() => normalized && onSend("sms", `+${normalized}`)}
            className="h-12 flex-1 rounded-xl bg-charcoal text-white border-[1.5px] border-ink shadow-[2px_2px_0_var(--ink)] font-bold hover:-translate-y-0.5 active:translate-y-0 transition-all"
            icon={<MessageSquareText className="size-4.5" aria-hidden="true" />}
          >
            {sending ? "Sending…" : "SMS"}
          </Button>
        )}
      </div>

      {channels.includes("email") && (
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={emailId}
            className="text-xs font-bold uppercase tracking-wider text-charcoal dark:text-foreground"
          >
            Customer&apos;s email
          </label>
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <Input
              id={emailId}
              type="email"
              inputMode="email"
              autoComplete="off"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="customer@example.com"
              className="h-12 w-full rounded-xl border-[1.5px] border-border bg-sand/30 px-4 text-base focus:border-ink focus:ring-0"
            />
            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={!emailValid || sending || !canSendFromShikaly}
              onClick={() => onSend("email", email.trim())}
              className="h-12 rounded-xl bg-sand text-charcoal border-[1.5px] border-border shadow-[2px_2px_0_var(--ink)] font-bold hover:bg-ember-soft hover:-translate-y-0.5 active:translate-y-0 transition-all"
              icon={<Mail className="size-4" aria-hidden="true" />}
            >
              {sending ? "Sending…" : "Email"}
            </Button>
          </div>
        </div>
      )}

      {sentMessage && (
        <p
          role="status"
          className="rounded-xl bg-mint px-4 py-2.5 text-sm font-semibold text-mint-ink border border-mint-ink/20"
        >
          {sentMessage}
        </p>
      )}

      <div className="flex items-center gap-3.5 rounded-2xl border-[1.5px] border-dashed border-charcoal/25 bg-sand/20 p-3.5">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-sand border-[1.5px] border-border text-charcoal shadow-[1px_1px_0_var(--ink)]">
          <QrCode className="size-7" aria-hidden="true" />
        </span>
        <div className="min-w-0 text-xs">
          <p className="font-bold text-charcoal text-sm">Customer QR code</p>
          {sale.receipt_url ? (
            <p className="break-all text-stone font-mono text-[11px] mt-0.5">
              {sale.receipt_url}
            </p>
          ) : (
            <p className="text-stone mt-0.5">
              The scan link appears once this offline sale syncs.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
