import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";

import { fieldErrorId } from "./form-field";

/**
 * A native `<select>` dressed like `TextInput`. Native on purpose: the phone's own picker is the
 * fastest way through a 16-region list on a shop counter.
 */
export function SelectInput({
  className,
  invalid,
  children,
  ...props
}: React.ComponentProps<"select"> & { invalid?: boolean }) {
  return (
    <div className="relative">
      <select
        aria-invalid={invalid || undefined}
        aria-describedby={invalid && props.id ? fieldErrorId(props.id) : undefined}
        className={cn(
          "h-12 sm:h-12.5 lg:h-12 xl:h-12.5 w-full min-w-0 cursor-pointer appearance-none rounded-xl sm:rounded-2xl bg-white pr-10 pl-4 font-body text-sm sm:text-base text-charcoal shadow-[0_1px_2px_rgb(29_30_27/0.04)] ring-1 ring-inset ring-charcoal/10 transition-shadow outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ember disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:ring-2 aria-invalid:ring-inset aria-invalid:ring-alert-ink/70",
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-4 size-4.5 -translate-y-1/2 text-stone"
      />
    </div>
  );
}
