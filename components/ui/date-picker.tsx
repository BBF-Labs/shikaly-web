"use client";

import {
  format,
  isAfter,
  isBefore,
  parseISO,
  startOfMonth,
} from "date-fns";
import {
  Calendar as CalendarIcon,
  X,
} from "lucide-react";
import * as React from "react";
import { useEffect, useMemo, useState } from "react";

import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  COMPACT_DATE_PRESETS,
  DATE_PRESET_OPTIONS,
  formatDayISO,
  presetDateRange,
} from "@/lib";
import { cn } from "@/lib/utils";

export interface DateRangeValue {
  from?: string;
  to?: string;
}

export interface DatePickerProps {
  mode?: "single" | "range";
  value?: string | DateRangeValue;
  onChange?: (val: string | DateRangeValue | undefined) => void;
  /** "compact" (default for ranges): four quick ranges. "extended": every range, including "All dates". */
  presets?: boolean | "compact" | "extended";
  onPresetSelect?: (preset: string) => void;
  minDate?: string;
  maxDate?: string;
  placeholder?: string;
  size?: "sm" | "default";
  variant?: "outline" | "secondary";
  className?: string;
  disabled?: boolean;
  id?: string;
  name?: string;
}

export function DatePicker({
  mode = "single",
  value,
  onChange,
  presets,
  onPresetSelect,
  minDate,
  maxDate,
  placeholder,
  size = "default",
  variant = "outline",
  className,
  disabled = false,
  id,
  name,
}: DatePickerProps) {
  const presetMode = presets === undefined ? (mode === "range" ? "compact" : false) : presets === true ? "compact" : presets;
  const presetOptions = presetMode === "extended" ? DATE_PRESET_OPTIONS : presetMode === "compact" ? COMPACT_DATE_PRESETS : [];
  const [open, setOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 640);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const singleValue = typeof value === "string" ? value : undefined;
  const rangeValue: DateRangeValue | undefined =
    typeof value === "object" && value !== null ? value : undefined;

  const parsedSingleDate = useMemo(() => {
    if (!singleValue) return undefined;
    try {
      return parseISO(singleValue);
    } catch {
      return undefined;
    }
  }, [singleValue]);

  const parsedRange = useMemo(() => {
    if (!rangeValue) return undefined;
    return {
      from: rangeValue.from ? parseISO(rangeValue.from) : undefined,
      to: rangeValue.to ? parseISO(rangeValue.to) : undefined,
    };
  }, [rangeValue]);

  const [month, setMonth] = useState<Date>(() => {
    if (parsedSingleDate) return parsedSingleDate;
    if (parsedRange?.from) return parsedRange.from;
    return new Date();
  });

  useEffect(() => {
    if (parsedSingleDate) {
      setMonth(parsedSingleDate);
    } else if (parsedRange?.from) {
      setMonth(parsedRange.from);
    }
  }, [parsedSingleDate, parsedRange?.from]);

  const monthBounds = useMemo(
    () => ({
      ...(minDate ? { startMonth: startOfMonth(parseISO(minDate)) } : {}),
      ...(maxDate ? { endMonth: startOfMonth(parseISO(maxDate)) } : {}),
    }),
    [minDate, maxDate],
  );

  const disabledDays = useMemo(() => {
    const matchers: Array<(date: Date) => boolean> = [];
    if (minDate) {
      const min = parseISO(minDate);
      matchers.push((date) => isBefore(date, min));
    }
    if (maxDate) {
      const max = parseISO(maxDate);
      matchers.push((date) => isAfter(date, max));
    }
    return matchers;
  }, [minDate, maxDate]);

  const handlePresetSelect = (presetKey: string) => {
    if (presetKey === "all") {
      onChange?.(undefined);
      setOpen(false);
      return;
    }

    const resolved = presetDateRange(presetKey);
    // Fired after `onChange` so a caller's "custom range" handler is overridden by the preset it names.
    const notifyPreset = () => onPresetSelect?.(presetKey);
    if (mode === "single") {
      onChange?.(resolved.date_from);
      if (resolved.date_from) {
        try {
          setMonth(parseISO(resolved.date_from));
        } catch {
          // Ignore
        }
      }
    } else {
      onChange?.({ from: resolved.date_from, to: resolved.date_to });
      if (resolved.date_from) {
        try {
          setMonth(parseISO(resolved.date_from));
        } catch {
          // Ignore
        }
      }
    }
    notifyPreset();
    setOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange?.(undefined);
  };

  const displayLabel = useMemo(() => {
    if (mode === "single") {
      if (!singleValue) return placeholder || "Select date";
      try {
        return format(parseISO(singleValue), "dd MMM yyyy");
      } catch {
        return singleValue;
      }
    }

    if (!rangeValue?.from && !rangeValue?.to) {
      return placeholder || "Select date range";
    }

    const fromLabel = rangeValue.from
      ? format(parseISO(rangeValue.from), "dd MMM yyyy")
      : "...";
    const toLabel = rangeValue.to
      ? format(parseISO(rangeValue.to), "dd MMM yyyy")
      : "...";

    if (rangeValue.from && rangeValue.to && rangeValue.from === rangeValue.to) {
      return fromLabel;
    }

    return `${fromLabel} - ${toLabel}`;
  }, [mode, singleValue, rangeValue, placeholder]);

  const hasValue = Boolean(singleValue || rangeValue?.from || rangeValue?.to);

  const calendarBody = (
    <div className="flex flex-col gap-3">
      {presetOptions.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {presetOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => handlePresetSelect(opt.value)}
              className="h-9 cursor-pointer rounded-full bg-(--lp-surface,var(--bg-2)) px-3.5 text-sm font-medium text-(--lp-ink,var(--ink)) outline-none transition-[background-color,transform] duration-150 hover:bg-(--lp-raise,var(--bg-3)) active:scale-[0.97] focus-visible:ring-4 focus-visible:ring-(--lp-ink,var(--ink))/30"
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}

      {mode === "single" ? (
        <Calendar
          mode="single"
          selected={parsedSingleDate}
          onSelect={(date) => {
            if (!date) {
              onChange?.(undefined);
            } else {
              onChange?.(formatDayISO(date));
              setOpen(false);
            }
          }}
          month={month}
          onMonthChange={setMonth}
          disabled={disabledDays}
          {...monthBounds}
        />
      ) : (
        <Calendar
          mode="range"
          selected={parsedRange}
          onSelect={(range) => {
            if (!range) {
              onChange?.(undefined);
            } else {
              onChange?.({
                from: range.from ? formatDayISO(range.from) : undefined,
                to: range.to ? formatDayISO(range.to) : undefined,
              });
            }
          }}
          month={month}
          onMonthChange={setMonth}
          disabled={disabledDays}
          {...monthBounds}
        />
      )}

      {hasValue && (
        <button
          type="button"
          onClick={handleClear}
          className="h-10 cursor-pointer self-start rounded-full px-3 text-sm font-medium text-(--lp-muted,var(--muted)) outline-none transition-colors hover:bg-(--lp-surface,var(--bg-2)) hover:text-(--lp-ink,var(--ink)) focus-visible:ring-4 focus-visible:ring-(--lp-ink,var(--ink))/30"
        >
          Clear
        </button>
      )}
    </div>
  );

  const triggerContent = (
    <button
      id={id}
      type="button"
      disabled={disabled}
      className={cn(
        "group inline-flex cursor-pointer items-center justify-between gap-2 rounded-full bg-(--lp-surface,var(--card)) font-medium text-(--lp-ink,var(--ink)) outline-none transition-[background-color,transform] duration-150",
        "hover:bg-(--lp-raise,var(--bg-2)) active:scale-[0.98] focus-visible:ring-4 focus-visible:ring-(--lp-ink,var(--ink))/30 disabled:pointer-events-none disabled:opacity-50",
        size === "sm" ? "h-10 px-4 text-sm" : "h-11 px-4 text-[0.9375rem]",
        variant === "secondary" && "bg-(--lp-raise,var(--bg-2))",
        className,
      )}
    >
      <div className="flex items-center gap-2 truncate">
        <CalendarIcon className="size-4 shrink-0" aria-hidden="true" />
        <span className={cn("truncate", !hasValue && "text-(--lp-muted,var(--muted)) font-normal")}>{displayLabel}</span>
      </div>
      {hasValue && (
        <span
          role="button"
          tabIndex={0}
          onClick={handleClear}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleClear(e as unknown as React.MouseEvent);
            }
          }}
          className="ml-1 grid size-6 place-items-center rounded-full text-(--lp-muted,var(--muted)) hover:bg-(--lp-raise,var(--bg-3)) hover:text-(--lp-ink,var(--ink))"
          aria-label="Clear date"
        >
          <X className="size-3.5" aria-hidden="true" />
        </span>
      )}
    </button>
  );

  if (isMobile) {
    return (
      <>
        <div onClick={() => setOpen(true)} className="inline-block w-full">
          {triggerContent}
        </div>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent side="bottom" className="rounded-t-[1.25rem] bg-(--lp-bg,var(--card)) p-5 pb-8 text-(--lp-ink,var(--ink))">
            <SheetHeader className="mb-2 text-left">
              <SheetTitle className="text-lg font-semibold">
                {mode === "range" ? "Select Date Range" : "Select Date"}
              </SheetTitle>
            </SheetHeader>
            {calendarBody}
          </SheetContent>
        </Sheet>
      </>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={triggerContent} />
      <PopoverContent
        align="start"
        className="w-[min(92vw,22rem)] rounded-[1.25rem] border-0 bg-(--lp-bg,var(--card)) p-4 text-(--lp-ink,var(--ink)) shadow-[0_16px_40px_rgb(20_21_20/0.16)]"
      >
        {calendarBody}
      </PopoverContent>
    </Popover>
  );
}
