"use client";

import { Bell, Check, MessageSquare } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { useBusinessCurrency } from "@/hooks/use-business-currency";
import type {
  INotificationPreferenceRow,
  INotificationPreferenceUpdate,
  ISmsUsageSummary,
  TNotificationChannel,
  TSmsUsageTone,
} from "@/interface";
import {
  buildPreferenceUpdates,
  minorToMajor,
  NOTIFICATION_CHANNEL_LABELS,
  setRowMinAmount,
  toggleRowChannel,
} from "@/lib";
import { cn } from "@/lib/utils";

import { PushAlertsCard, type PushAlertsCardProps } from "./push-alerts-card";

const USAGE_BAR_CLASS: Record<TSmsUsageTone, string> = {
  ok: "bg-forest",
  warning: "bg-amber-500",
  full: "bg-ember",
};

const USAGE_HINT: Record<TSmsUsageTone, string> = {
  ok: "SMS is only sent to people who turn it on.",
  warning: "You are close to this month's SMS limit. Urgent security alerts are still delivered.",
  full: "You have reached this month's SMS limit. Urgent security alerts are still delivered.",
};

export interface NotificationPreferencesPanelProps {
  push?: PushAlertsCardProps;
  rows: INotificationPreferenceRow[];
  smsUsage: ISmsUsageSummary | null;
  onSave?: (preferences: INotificationPreferenceUpdate[]) => Promise<unknown> | void;
}

export function NotificationPreferencesPanel({ push, rows, smsUsage, onSave }: NotificationPreferencesPanelProps) {
  const { exponent, parse, currency } = useBusinessCurrency();
  const [syncedRows, setSyncedRows] = useState<INotificationPreferenceRow[] | null>(null);
  const [draft, setDraft] = useState(rows);
  const [amountText, setAmountText] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  if (syncedRows !== rows) {
    setSyncedRows(rows);
    setDraft(rows);
    setAmountText(
      Object.fromEntries(
        rows
          .filter((row) => row.hasMinAmount && row.minAmountMinor)
          .map((row) => [row.type, String(minorToMajor(row.minAmountMinor as number, exponent))]),
      ),
    );
  }

  const handleAmountChange = (type: string, text: string) => {
    setAmountText((previous) => ({ ...previous, [type]: text }));
    if (text.trim() === "") {
      setDraft((previous) => setRowMinAmount(previous, type, null));
      return;
    }
    const minor = parse(text);
    if (minor !== null) setDraft((previous) => setRowMinAmount(previous, type, minor));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave?.(buildPreferenceUpdates(draft));
      toast.success("Notification preferences saved");
    } catch {
      toast.error("Failed to save notification preferences");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
    {push && <PushAlertsCard {...push} />}
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-[16rem_1fr]">
      <div>
        <h2 className="flex items-center gap-2 font-display text-base font-bold text-charcoal dark:text-foreground">
          <Bell className="size-4 text-forest" />
          <span>Notifications</span>
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-stone dark:text-muted-foreground">
          Choose how you hear about each event. In-app alerts are always free. SMS and email are off until you turn them on, so you only pay for what you want.
        </p>
        <Button
          type="button"
          variant="forest"
          size="sm"
          onClick={handleSave}
          disabled={isSaving || draft.length === 0}
          className="mt-4"
        >
          <Check className="mr-1 size-3.5" />
          <span>{isSaving ? "Saving..." : "Save Preferences"}</span>
        </Button>
      </div>

      <div className="flex flex-col gap-4">
        {smsUsage && (
          <Card className="flex flex-col gap-2.5 border-[1.5px] border-border p-4 shadow-[3px_3px_0_var(--ink)]">
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-sm font-semibold text-charcoal dark:text-foreground">
                <MessageSquare className="size-4 text-forest" aria-hidden="true" />
                SMS this month
              </span>
              <span
                className={cn(
                  "text-sm font-bold",
                  smsUsage.tone === "ok" && "text-charcoal dark:text-foreground",
                  smsUsage.tone === "warning" && "text-amber-600",
                  smsUsage.tone === "full" && "text-ember",
                )}
              >
                {smsUsage.label}
              </span>
            </div>
            <Progress
              aria-label="SMS used this month"
              segments={[{ value: smsUsage.percent, className: USAGE_BAR_CLASS[smsUsage.tone] }]}
            />
            <p className="text-xs text-stone dark:text-muted-foreground">
              {USAGE_HINT[smsUsage.tone]} {smsUsage.period}
            </p>
          </Card>
        )}

        <div className="overflow-hidden rounded-[12px] border-[1.5px] border-border bg-white shadow-xs dark:border-border dark:bg-card">
          {draft.length === 0 ? (
            <p className="px-5 py-8 text-center text-xs text-stone dark:text-muted-foreground">
              No notification types to configure yet.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {draft.map((row) => (
                <li key={row.type} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="font-semibold text-charcoal dark:text-foreground">{row.label}</div>
                    {row.description && (
                      <div className="mt-0.5 text-xs text-stone dark:text-muted-foreground">{row.description}</div>
                    )}
                    {row.hasMinAmount && (
                      <div className="mt-3 flex max-w-xs flex-col gap-1">
                        <label htmlFor={`min-amount-${row.type}`} className="text-xs font-semibold text-charcoal dark:text-foreground">
                          Only tell me about sales of at least {currency ?? ""}
                        </label>
                        <Input
                          id={`min-amount-${row.type}`}
                          inputMode="decimal"
                          placeholder="No minimum"
                          value={amountText[row.type] ?? ""}
                          onChange={(event) => handleAmountChange(row.type, event.target.value)}
                        />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    {row.allowedChannels.map((channel) => (
                      <ChannelToggle
                        key={channel}
                        channel={channel}
                        label={row.label}
                        enabled={row.channels.includes(channel)}
                        optIn={row.optInChannels.includes(channel)}
                        onToggle={() => setDraft((previous) => toggleRowChannel(previous, row.type, channel))}
                      />
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
    </div>
  );
}

interface ChannelToggleProps {
  channel: TNotificationChannel;
  label: string;
  enabled: boolean;
  optIn: boolean;
  onToggle: () => void;
}

function ChannelToggle({ channel, label, enabled, optIn, onToggle }: ChannelToggleProps) {
  const name = NOTIFICATION_CHANNEL_LABELS[channel];
  return (
    <Button
      type="button"
      size="sm"
      variant={enabled ? "forest" : "outline"}
      aria-pressed={enabled}
      aria-label={`${name} for ${label}`}
      onClick={onToggle}
      className="gap-1.5 rounded-[8px]"
    >
      {enabled && <Check className="size-3.5" aria-hidden="true" />}
      <span>{name}</span>
      {optIn && (
        <Badge variant="outline" className="ml-0.5 px-1.5 py-0 text-[0.625rem]">
          Opt-in
        </Badge>
      )}
    </Button>
  );
}
