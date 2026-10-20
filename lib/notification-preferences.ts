import type {
  INotificationPreference,
  INotificationPreferenceRow,
  INotificationPreferenceUpdate,
  INotificationUsage,
  ISmsUsageSummary,
  TNotificationChannel,
} from "@/interface";

import { formatDate } from "./utils";

export const NOTIFICATION_CHANNELS = ["in_app", "sms", "email", "push"] as const satisfies readonly TNotificationChannel[];

export const NOTIFICATION_CHANNEL_LABELS: Record<TNotificationChannel, string> = {
  in_app: "In-app",
  sms: "SMS",
  email: "Email",
  push: "Push",
};

const OPT_IN_CHANNELS: readonly TNotificationChannel[] = ["sms", "email"];
const SMS_WARNING_PERCENT = 80;

function humanizeType(type: string): string {
  const words = type.replace(/[._]+/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function orderChannels(channels: Iterable<TNotificationChannel>): TNotificationChannel[] {
  const set = new Set(channels);
  return NOTIFICATION_CHANNELS.filter((channel) => set.has(channel));
}

export function buildPreferenceRows(preferences: INotificationPreference[] | undefined): INotificationPreferenceRow[] {
  return (preferences ?? []).map((preference) => {
    const allowedChannels = orderChannels(preference.allowed_channels ?? NOTIFICATION_CHANNELS);
    const defaults = new Set(preference.default_channels ?? []);
    const hasMinAmount = Boolean(preference.options && "min_amount_minor" in preference.options);
    return {
      type: preference.notification_type,
      label: preference.label?.trim() || humanizeType(preference.notification_type),
      description: preference.description?.trim() ?? "",
      allowedChannels,
      optInChannels: allowedChannels.filter((channel) => OPT_IN_CHANNELS.includes(channel) && !defaults.has(channel)),
      channels: orderChannels(preference.channels.filter((channel) => allowedChannels.includes(channel))),
      hasMinAmount,
      minAmountMinor: hasMinAmount ? (preference.options?.min_amount_minor ?? null) : null,
    };
  });
}

export function toggleRowChannel(
  rows: INotificationPreferenceRow[],
  type: string,
  channel: TNotificationChannel,
): INotificationPreferenceRow[] {
  return rows.map((row) => {
    if (row.type !== type || !row.allowedChannels.includes(channel)) return row;
    const channels = row.channels.includes(channel)
      ? row.channels.filter((existing) => existing !== channel)
      : orderChannels([...row.channels, channel]);
    return { ...row, channels };
  });
}

export function setRowMinAmount(
  rows: INotificationPreferenceRow[],
  type: string,
  minAmountMinor: number | null,
): INotificationPreferenceRow[] {
  return rows.map((row) => (row.type === type && row.hasMinAmount ? { ...row, minAmountMinor } : row));
}

export function buildPreferenceUpdates(rows: INotificationPreferenceRow[]): INotificationPreferenceUpdate[] {
  return rows.map((row) => ({
    notification_type: row.type,
    channels: row.channels,
    ...(row.hasMinAmount ? { options: { min_amount_minor: row.minAmountMinor } } : {}),
  }));
}

export function summarizeSmsUsage(usage: INotificationUsage | undefined): ISmsUsageSummary | null {
  if (!usage) return null;
  const hasCap = typeof usage.cap === "number" && usage.cap > 0;
  const rawPercent = hasCap ? (usage.percent ?? (usage.used / (usage.cap as number)) * 100) : 0;
  const percent = Math.min(100, Math.max(0, Math.round(rawPercent)));
  const tone = !hasCap ? "ok" : percent >= 100 ? "full" : percent >= SMS_WARNING_PERCENT ? "warning" : "ok";
  const period = usage.period_end ? `Resets after ${formatDate(usage.period_end)}` : "";
  return {
    label: hasCap ? `${usage.used} of ${usage.cap} this month` : `${usage.used} sent this month`,
    percent,
    tone,
    period,
  };
}
