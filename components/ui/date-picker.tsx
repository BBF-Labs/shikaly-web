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
  RotateCcw,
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
  presets?: boolean;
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
  presets = true,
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
      {presets && (
        <div className="flex flex-wrap items-center gap-1 border-b border-border pb-2.5">
          {DATE_PRESET_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => handlePresetSelect(opt.value)}
              className="rounded-[6px] border border-border bg-stone/5 px-2 py-0.5 text-[11px] font-semibold text-charcoal transition-all hover:bg-stone/15 active:scale-95 dark:border-border dark:bg-muted/40 dark:text-foreground"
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

      <div className="flex items-center justify-between border-t border-border pt-2 text-xs">
        <button
          type="button"
          onClick={() => {
            const today = new Date();
            setMonth(today);
            if (mode === "single") {
              onChange?.(formatDayISO(today));
              setOpen(false);
            } else {
              const todayIso = formatDayISO(today);
              onChange?.({ from: todayIso, to: todayIso });
            }
          }}
          className="inline-flex items-center gap-1 text-xs font-bold text-accent hover:underline"
        >
          <RotateCcw className="size-3" />
          <span>Today</span>
        </button>
        {hasValue && (
          <button
            type="button"
            onClick={handleClear}
            className="text-xs font-semibold text-danger hover:underline"
          >
            Clear selection
          </button>
        )}
      </div>
    </div>
  );

  const triggerContent = (
    <button
      id={id}
      type="button"
      disabled={disabled}
      className={cn(
        "group inline-flex items-center justify-between gap-2 border-[1.5px] border-border bg-white text-sm font-semibold text-ink transition-all outline-none",
        "hover:border-ink hover:-translate-y-0.5 hover:shadow-[3px_3px_0_var(--ink)] active:translate-y-0 active:shadow-none",
        "focus-visible:border-ink focus-visible:shadow-[3px_3px_0_var(--ink)] disabled:pointer-events-none disabled:opacity-50",
        size === "sm"
          ? "h-9 rounded-[10px] px-3 text-xs"
          : "h-11 rounded-[12px] px-3.5 text-sm",
        variant === "secondary" && "bg-bg-2 border-bg-3",
        "dark:bg-card dark:border-border dark:text-foreground dark:hover:border-foreground dark:hover:shadow-[3px_3px_0_var(--foreground)]",
        className
      )}
    >
      <div className="flex items-center gap-2 truncate">
        <CalendarIcon className="size-4 shrink-0 text-stone dark:text-muted-foreground" />
        <span
          className={cn(
            "truncate",
            !hasValue && "text-muted/60 font-normal"
          )}
        >
          {displayLabel}
        </span>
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
          className="ml-1 rounded-full p-0.5 text-stone/70 hover:bg-stone/20 hover:text-charcoal dark:hover:bg-muted dark:hover:text-foreground"
          aria-label="Clear date"
        >
          <X className="size-3.5" />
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
          <SheetContent side="bottom" className="p-5 pb-8 rounded-t-[20px]">
            <SheetHeader className="mb-2 text-left">
              <SheetTitle className="text-base font-extrabold font-heading">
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
        className="w-[min(92vw,22rem)] rounded-[12px] border-[1.5px] border-border bg-card p-4 shadow-[4px_4px_0_var(--ink)] dark:border-border"
      >
        {calendarBody}
      </PopoverContent>
    </Popover>
  );
}
