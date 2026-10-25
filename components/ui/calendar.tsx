"use client";

import * as React from "react";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "lucide-react";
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
      captionLayout="dropdown"
      startMonth={new Date(2000, 0)}
      endMonth={new Date(new Date().getFullYear() + 2, 11)}
      className={cn("p-2", className)}
      classNames={{
        root: cn(defaultClassNames.root, "w-full"),
        months: cn(defaultClassNames.months, "relative flex w-full flex-col gap-4 sm:flex-row"),
        month: cn(defaultClassNames.month, "flex w-full flex-col gap-3"),
        month_caption: cn(
          defaultClassNames.month_caption,
          "relative flex h-8 items-center justify-center font-heading text-sm font-bold text-foreground"
        ),
        caption_label: cn(
          defaultClassNames.caption_label,
          "flex items-center gap-1 text-sm font-bold [&>svg]:size-3.5 [&>svg]:opacity-60"
        ),
        dropdowns: cn(defaultClassNames.dropdowns, "flex items-center justify-center gap-1.5"),
        dropdown_root: cn(
          defaultClassNames.dropdown_root,
          "relative inline-flex h-8 items-center rounded-[8px] border-[1.5px] border-border px-2 hover:border-ink has-focus-visible:border-ink"
        ),
        dropdown: cn(defaultClassNames.dropdown, "absolute inset-0 size-full cursor-pointer opacity-0"),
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
          "text-stone dark:text-muted-foreground flex-1 font-bold text-[0.8rem] text-center"
        ),
        week: cn(defaultClassNames.week, "flex w-full mt-1"),
        day: cn(
          defaultClassNames.day,
          "relative flex-1 p-0 text-center text-sm focus-within:relative focus-within:z-20 rounded-[8px]"
        ),
        day_button: cn(
          buttonVariants({ variant: "ghost" }),
          defaultClassNames.day_button,
          "h-9 w-full p-0 font-semibold rounded-[8px] hover:bg-stone/10 dark:hover:bg-muted"
        ),
        range_start: cn(defaultClassNames.range_start, "rounded-l-[8px]"),
        range_end: cn(defaultClassNames.range_end, "rounded-r-[8px]"),
        selected: cn(
          defaultClassNames.selected,
          "bg-accent font-bold shadow-[2px_2px_0_var(--ink)] [&>button]:text-accent-foreground [&>button]:hover:bg-transparent [&>button]:hover:text-accent-foreground"
        ),
        today: cn(defaultClassNames.today, "ring-1 ring-inset ring-accent [&>button]:font-extrabold"),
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
          "!bg-accent/15 !shadow-none rounded-none [&&>button]:text-foreground"
        ),
        hidden: cn(defaultClassNames.hidden, "invisible"),
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation, className: chevronClassName, ...chevronProps }) => {
          if (orientation === "left") {
            return <ChevronLeft className={cn("size-4", chevronClassName)} {...chevronProps} />;
          }
          if (orientation === "down") {
            return <ChevronDown className={cn("size-4", chevronClassName)} {...chevronProps} />;
          }
          if (orientation === "up") {
            return <ChevronUp className={cn("size-4", chevronClassName)} {...chevronProps} />;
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
