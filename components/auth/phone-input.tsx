import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export type PhoneInputProps = React.ComponentProps<typeof Input> & {
  /** The country's dial code, shown as a fixed prefix ("🇬🇭 +233"). */
  dialCode: string;
  flag?: string | null;
  invalid?: boolean;
};

/** A phone field with the country's flag and dial code pinned to its left. */
export function PhoneInput({ dialCode, flag, className, invalid, ...props }: PhoneInputProps) {
  return (
    <div className="relative">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 flex items-center gap-1.5 border-r border-border pr-3 pl-3.5 font-body text-sm font-semibold text-charcoal sm:text-base"
      >
        {flag && <span className="text-base leading-none">{flag}</span>}
        {dialCode}
      </span>
      <Input
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        aria-invalid={invalid || undefined}
        className={cn(flag ? "pl-[6.25rem]" : "pl-[4.75rem]", "bg-white", className)}
        {...props}
      />
    </div>
  );
}
