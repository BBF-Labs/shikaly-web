"use client";

import {
  LoaderCircle,
  Mail,
  MessageCircle,
  MessageSquareText,
  Send,
} from "lucide-react";
import { useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { TReceiptChannel } from "@/interface";
import { normalizePhone } from "@/lib";
import { cn } from "@/lib/utils";

const CHANNEL_META: Record<
  TReceiptChannel,
  { label: string; icon: typeof Mail; placeholder: string }
> = {
  email: { label: "Email", icon: Mail, placeholder: "customer@example.com" },
  sms: { label: "SMS", icon: MessageSquareText, placeholder: "024 123 4567" },
  whatsapp: {
    label: "WhatsApp",
    icon: MessageCircle,
    placeholder: "024 123 4567",
  },
};

export interface ReceiptSendPopoverProps {
  channels: TReceiptChannel[];
  pending?: boolean;
  onSend: (channel: TReceiptChannel, recipient: string) => Promise<boolean>;
  label?: string;
  className?: string;
}

/** Sends one receipt by a backend-allowed channel (email, SMS or WhatsApp) to a typed recipient. */
export function ReceiptSendPopover({
  channels,
  pending,
  onSend,
  label = "Send",
  className,
}: ReceiptSendPopoverProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [channel, setChannel] = useState<TReceiptChannel | null>(null);
  const [value, setValue] = useState("");

  if (channels.length === 0) return null;

  const active = channel && channels.includes(channel) ? channel : channels[0];
  const meta = CHANNEL_META[active];
  const phone = normalizePhone(value);
  const recipient =
    active === "email" ? value.trim() : phone ? `+${phone}` : "";
  const valid =
    active === "email"
      ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)
      : phone !== null;

  const submit = async () => {
    if (!valid || pending) return;
    if (await onSend(active, recipient)) {
      setOpen(false);
      setValue("");
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        className={cn(
          "inline-flex h-8 items-center gap-1.5 rounded-[10px] border-[1.5px] border-border bg-white px-3 text-xs font-semibold text-ink transition-colors hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink",
          className,
        )}
      >
        <Send className="size-3.5" aria-hidden="true" />
        {label}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-72 rounded-[14px] border-[1.5px] border-ink p-3 shadow-[3px_3px_0_var(--ink)]"
      >
        <div
          role="radiogroup"
          aria-label="Send receipt by"
          className="mb-3 flex gap-1 rounded-[10px] bg-subtle p-1"
        >
          {channels.map((item) => {
            const Icon = CHANNEL_META[item].icon;
            return (
              <button
                key={item}
                type="button"
                role="radio"
                aria-checked={active === item}
                onClick={() => {
                  setChannel(item);
                  setValue("");
                }}
                className={cn(
                  "flex h-8 flex-1 items-center justify-center gap-1.5 rounded-[8px] text-xs font-semibold transition-colors",
                  active === item
                    ? "bg-ink text-white"
                    : "text-muted hover:text-ink",
                )}
              >
                <Icon className="size-3.5" aria-hidden="true" />
                {CHANNEL_META[item].label}
              </button>
            );
          })}
        </div>
        <label htmlFor={id} className="mb-1.5 block text-xs font-bold text-ink">
          {active === "email" ? "Customer's email" : "Customer's phone"}
        </label>
        <Input
          id={id}
          type={active === "email" ? "email" : "tel"}
          inputMode={active === "email" ? "email" : "tel"}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={meta.placeholder}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              void submit();
            }
          }}
        />
        <Button
          type="button"
          variant="forest"
          size="sm"
          className="mt-3 w-full"
          disabled={!valid || pending}
          onClick={() => void submit()}
        >
          {pending ? (
            <LoaderCircle className="animate-spin" aria-hidden="true" />
          ) : null}
          Send by {meta.label}
        </Button>
      </PopoverContent>
    </Popover>
  );
}
