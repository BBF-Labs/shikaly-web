"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DayPicker, getDefaultClassNames } from "react-day-picker";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  const defaultClassNames = getDefaultClassNames();

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-2", className)}
      classNames={{
        root: cn(defaultClassNames.root, "w-fit"),
        months: cn(defaultClassNames.months, "relative flex flex-col gap-4 sm:flex-row"),
        month: cn(defaultClassNames.month, "flex flex-col gap-3"),
        month_caption: cn(
          defaultClassNames.month_caption,
          "relative flex h-8 items-center justify-center font-heading text-sm font-bold text-foreground"
        ),
        caption_label: cn(defaultClassNames.caption_label, "text-sm font-bold"),
        nav: cn(
          defaultClassNames.nav,
          "absolute inset-x-0 flex items-center justify-between"
        ),
        button_previous: cn(
          buttonVariants({ variant: "outline", size: "icon-xs" }),
          defaultClassNames.button_previous,
          "size-7 bg-transparent p-0 opacity-80 hover:opacity-100 z-10"
        ),
        button_next: cn(
          buttonVariants({ variant: "outline", size: "icon-xs" }),
          defaultClassNames.button_next,
          "size-7 bg-transparent p-0 opacity-80 hover:opacity-100 z-10"
        ),
        month_grid: cn(defaultClassNames.month_grid, "w-full border-collapse space-y-1"),
        weekdays: cn(defaultClassNames.weekdays, "flex"),
        weekday: cn(
          defaultClassNames.weekday,
          "text-stone dark:text-muted-foreground w-8 font-bold text-[0.8rem] text-center"
        ),
        week: cn(defaultClassNames.week, "flex w-full mt-1"),
        day: cn(
          defaultClassNames.day,
          "relative p-0 text-center text-sm focus-within:relative focus-within:z-20 first:[&:has([aria-selected])]:rounded-l-[8px] last:[&:has([aria-selected])]:rounded-r-[8px]"
        ),
        day_button: cn(
          buttonVariants({ variant: "ghost" }),
          defaultClassNames.day_button,
          "size-8 p-0 font-semibold aria-selected:opacity-100 rounded-[8px] hover:bg-stone/10 dark:hover:bg-muted"
        ),
        range_start: cn(defaultClassNames.range_start, "rounded-l-[8px]"),
        range_end: cn(defaultClassNames.range_end, "rounded-r-[8px]"),
        selected: cn(
          defaultClassNames.selected,
          "bg-forest text-white hover:bg-forest hover:text-white focus:bg-forest focus:text-white dark:bg-mint dark:text-mint-ink font-bold shadow-[2px_2px_0_var(--ink)]"
        ),
        today: cn(defaultClassNames.today, "border border-accent text-accent font-bold"),
        outside: cn(
          defaultClassNames.outside,
          "text-stone/40 dark:text-muted-foreground/30 opacity-50"
        ),
        disabled: cn(
          defaultClassNames.disabled,
          "text-stone/30 opacity-30 cursor-not-allowed pointer-events-none"
        ),
        range_middle: cn(
          defaultClassNames.range_middle,
          "aria-selected:bg-mint/40 aria-selected:text-mint-ink rounded-none dark:aria-selected:bg-mint/20"
        ),
        hidden: cn(defaultClassNames.hidden, "invisible"),
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation, className: chevronClassName, ...chevronProps }) => {
          if (orientation === "left") {
            return <ChevronLeft className={cn("size-4", chevronClassName)} {...chevronProps} />;
          }
          return <ChevronRight className={cn("size-4", chevronClassName)} {...chevronProps} />;
        },
      }}
      {...props}
    />
  );
}
Calendar.displayName = "Calendar";

export { Calendar };
