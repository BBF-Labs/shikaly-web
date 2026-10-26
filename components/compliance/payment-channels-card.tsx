import { Banknote, Check, CreditCard, Landmark, Lock, Smartphone, Zap, type LucideIcon } from "lucide-react";

import type { TPaymentChannel } from "@/interface";
import { cn } from "@/lib/utils";

import { COMPLIANCE_STYLES } from "./compliance-styles";

const CHANNELS: { id: TPaymentChannel; label: string; description: string; icon: LucideIcon }[] = [
  { id: "cash", label: "Cash", description: "Ring up and count it at close.", icon: Banknote },
  {
    id: "manual_momo",
    label: "Manual MoMo",
    description: "The customer sends to your wallet; the cashier confirms it.",
    icon: Smartphone,
  },
  {
    id: "card",
    label: "Card payments",
    description: "Visa and Mastercard.",
    icon: CreditCard,
  },
  {
    id: "automated_momo",
    label: "Automated MoMo",
    description: "A payment prompt on the customer's phone, confirmed for you.",
    icon: Zap,
  },
  {
    id: "bank_settlement",
    label: "Bank settlement",
    description: "Card and MoMo takings paid straight into your account.",
    icon: Landmark,
  },
];

const DEFAULT_CHANNELS: Record<TPaymentChannel, boolean> = {
  cash: true,
  manual_momo: true,
  card: false,
  automated_momo: false,
  bank_settlement: false,
};

export interface PaymentChannelsCardProps {
  channels?: Record<TPaymentChannel, boolean> | null;
  className?: string;
}

/** What the shop can take today, and what verification switches on. */
export function PaymentChannelsCard({ channels, className }: PaymentChannelsCardProps) {
  const safeChannels: Record<TPaymentChannel, boolean> = {
    ...DEFAULT_CHANNELS,
    ...(channels ?? {}),
  };
  const live = CHANNELS.filter((channel) => safeChannels[channel.id]);
  const locked = CHANNELS.filter((channel) => !safeChannels[channel.id]);

  return (
    <section aria-labelledby="channels-title" className={cn(COMPLIANCE_STYLES.CARD, className)}>
      <h2 id="channels-title" className={cn(COMPLIANCE_STYLES.CARD_TITLE, "mt-1.5")}>
        What&apos;s on right now
      </h2>

      <ChannelGroup title="Live now" channels={live} live />
      {locked.length > 0 && <ChannelGroup title="Switches on after verification" channels={locked} live={false} />}
    </section>
  );
}

function ChannelGroup({
  title,
  channels,
  live,
}: {
  title: string;
  channels: typeof CHANNELS;
  live: boolean;
}) {
  return (
    <div className="mt-5">
      <p className="text-sm font-semibold text-(--lp-muted)">{title}</p>
      <ul className="mt-2 flex flex-col gap-2">
        {channels.map(({ id, label, description, icon: Icon }) => (
          <li
            key={id}
            className={cn("flex items-center gap-3 rounded-[1.25rem] px-3 py-3", live ? "bg-(--lp-mint)/45" : "bg-(--lp-surface)")}
          >
            <span
              aria-hidden="true"
              className={cn(
                "flex size-9 shrink-0 items-center justify-center rounded-[1.25rem]",
                live ? "bg-(--lp-surface) text-(--lp-mint-ink)" : "bg-(--lp-surface) text-(--lp-muted)",
              )}
            >
              <Icon className="size-4" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className={cn("text-sm font-semibold", live ? "text-(--lp-ink)" : "text-(--lp-ink)/80")}>{label}</span>
              <span className="text-sm leading-relaxed text-(--lp-muted)">{description}</span>
            </span>
            {live ? (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-(--lp-surface) px-2 py-0.5 text-sm font-semibold text-(--lp-mint-ink)">
                <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                Live
              </span>
            ) : (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-(--lp-surface) px-2 py-0.5 text-sm font-semibold text-(--lp-muted)">
                <Lock className="size-3" aria-hidden="true" />
                Locked
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
