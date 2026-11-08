import { UTCDate } from "@date-fns/utc";
import {
  compareAsc,
  differenceInCalendarDays,
  parseISO,
  compareDesc,
  endOfMonth,
  format,
  startOfMonth,
  startOfQuarter,
  startOfYear,
  startOfWeek,
  subDays,
  subMonths,
} from "date-fns";

import type { TRangePreset } from "@/interface";
import { ALL_FILTER_VALUE } from "@/lib/utils";

export interface DateRangeFilter {
  date_from?: string;
  date_to?: string;
}

export interface DatePresetOption {
  label: string;
  value: string;
}

/** The four quick ranges on the home and reports. */
export const COMPACT_DATE_PRESETS: DatePresetOption[] = [
  { label: "Today", value: "today" },
  { label: "7 days", value: "last_7_days" },
  { label: "30 days", value: "last_30_days" },
  { label: "This month", value: "month" },
];

/** Every range, for table filters that also need "Yesterday", a year view and "All dates". */
export const DATE_PRESET_OPTIONS: DatePresetOption[] = [
  { label: "Today", value: "today" },
  { label: "Yesterday", value: "yesterday" },
  { label: "Last 7 days", value: "last_7_days" },
  { label: "Last 30 days", value: "last_30_days" },
  { label: "This week", value: "week" },
  { label: "This month", value: "month" },
  { label: "This year", value: "year" },
  { label: "All dates", value: ALL_FILTER_VALUE },
];

// Report endpoints resolve `range_preset` on the server (DateRangeResolver: day|week|month|year|custom)
// as the full calendar period, while the picker's "week"/"month"/"year" run up to today. The totals are
// identical because a future day holds no sales, so these picker presets are sent as the server preset
// and every other picker range goes as `custom` with explicit dates.
const SERVER_RANGE_PRESETS: Record<string, TRangePreset> = {
  today: "day",
  week: "week",
  month: "month",
  year: "year",
};

const PICKER_KEYS_BY_SERVER_PRESET: Record<TRangePreset, string | null> = {
  day: "today",
  week: "week",
  month: "month",
  year: "year",
  custom: null,
};

export function toServerRangePreset(pickerPreset: string): TRangePreset {
  return SERVER_RANGE_PRESETS[pickerPreset] ?? "custom";
}

export function toRangeQueryParams(
  preset: TRangePreset,
  range: { from?: string; to?: string },
): { range_preset: TRangePreset; start_date?: string; end_date?: string } {
  if (preset !== "custom") return { range_preset: preset };
  const from = range.from ?? range.to;
  const to = range.to ?? range.from;
  if (!from || !to) return { range_preset: "day" };
  return { range_preset: "custom", start_date: from, end_date: to };
}

export function toPickerPresetKey(serverPreset: TRangePreset): string | null {
  return PICKER_KEYS_BY_SERVER_PRESET[serverPreset];
}

export function daysAgoISO(days: number, now: Date = new Date()): string {
  return formatDayISO(subDays(now, days));
}

/** Formats a date into a standard UTC calendar day string (`YYYY-MM-DD`). */
export function formatDayISO(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

/**
 * Turns a standard relative filter preset (`"today"`, `"yesterday"`, `"week"`, `"month"`)
 * into inclusive `date_from` and `date_to` bounds formatted as `YYYY-MM-DD`.
 *
 * Uses `UTCDate` to preserve exact day boundaries independent of the client's local timezone.
 */
export function presetDateRange(
  preset: string,
  now: Date = new Date(),
): DateRangeFilter {
  const day = new UTCDate(now);

  switch (preset) {
    case "today": {
      const formatted = formatDayISO(day);
      return { date_from: formatted, date_to: formatted };
    }
    case "yesterday": {
      const yesterday = formatDayISO(subDays(day, 1));
      return { date_from: yesterday, date_to: yesterday };
    }
    case "week":
      return {
        date_from: formatDayISO(startOfWeek(day, { weekStartsOn: 1 })),
        date_to: formatDayISO(day),
      };
    case "month":
      return {
        date_from: formatDayISO(startOfMonth(day)),
        date_to: formatDayISO(day),
      };
    case "year":
      return {
        date_from: formatDayISO(startOfYear(day)),
        date_to: formatDayISO(day),
      };
    case "last_7_days":
      return { date_from: formatDayISO(subDays(day, 6)), date_to: formatDayISO(day) };
    case "last_30_days":
      return { date_from: formatDayISO(subDays(day, 29)), date_to: formatDayISO(day) };
    default:
      return {};
  }
}

export interface MonthRange {
  /** Short month name, e.g. `Sep`. */
  label: string;
  date_from: string;
  date_to: string;
}

/**
 * The last `count` calendar months, oldest first, each as inclusive `date_from`/`date_to` bounds. The
 * current month ends today rather than at month end, so it reads as "so far", not a full month.
 * Like `presetDateRange`, days are UTC so a range never shifts with the client's timezone.
 */
export function lastMonthRanges(count: number, now: Date = new Date()): MonthRange[] {
  const today = new UTCDate(now);
  return Array.from({ length: count }, (_, index) => {
    const month = subMonths(today, count - 1 - index);
    const isCurrent = index === count - 1;
    return {
      label: format(month, "MMM"),
      date_from: formatDayISO(startOfMonth(month)),
      date_to: formatDayISO(isCurrent ? today : endOfMonth(month)),
    };
  });
}

/** Chronologically compares two date values (strings or Date objects) ascending (oldest first). */
export function compareDatesAsc(a: string | Date, b: string | Date): number {
  return compareAsc(new Date(a), new Date(b));
}

/**
 * The current calendar quarter as `"YYYY-Qn"` (e.g. `"2026-Q3"`), matching the backend's
 * `Assessment.period`/`revenue_targets.period` free-text convention — this app never parses that
 * string, only builds it in this one shape so a target set here matches what a caller looks up.
 */
export function currentQuarterPeriod(now: Date = new Date()): string {
  const today = new UTCDate(now);
  return `${today.getFullYear()}-Q${Math.floor(today.getMonth() / 3) + 1}`;
}

/** The current calendar quarter to date — start of quarter through today, both UTC. */
export function currentQuarterDateRange(now: Date = new Date()): DateRangeFilter {
  const today = new UTCDate(now);
  return { date_from: formatDayISO(startOfQuarter(today)), date_to: formatDayISO(today) };
}

/** 1 January of the current year to today, both as `YYYY-MM-DD` (UTC). */
export function yearToDateRange(now: Date = new Date()): { date_from: string; date_to: string } {
  const today = new UTCDate(now);
  return { date_from: formatDayISO(startOfYear(today)), date_to: formatDayISO(today) };
}

/** Chronologically compares two date values (strings or Date objects) descending (newest first). */
export function compareDatesDesc(a: string | Date, b: string | Date): number {
  return compareDesc(new Date(a), new Date(b));
}

export type TDayRangeKind = "today" | "yesterday" | "week" | "custom";

export function classifyDayRange(range: { from?: string; to?: string }, now: Date = new Date()): TDayRangeKind {
  const today = formatDayISO(now);
  const from = range.from ?? today;
  const to = range.to ?? from;
  if (from === to) {
    if (from === today) return "today";
    if (from === formatDayISO(subDays(now, 1))) return "yesterday";
  }
  const span = differenceInCalendarDays(parseISO(to), parseISO(from)) + 1;
  return span >= 2 && span <= 7 ? "week" : "custom";
}

export function todayRange(now: Date = new Date()): { from: string; to: string } {
  const today = formatDayISO(now);
  return { from: today, to: today };
}
