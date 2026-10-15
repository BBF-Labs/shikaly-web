import { cn } from "@/lib/utils";

import { TextInput } from "./form-field";

export type PhoneInputProps = React.ComponentProps<typeof TextInput> & {
  /** The country's dial code, shown as a fixed prefix ("🇬🇭 +233"). */
  dialCode: string;
  flag?: string | null;
};

/** A phone field with the country's flag and dial code pinned to its left. */
export function PhoneInput({ dialCode, flag, className, ...props }: PhoneInputProps) {
  return (
    <div className="relative">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 flex items-center gap-1.5 border-r border-charcoal/10 pr-3 pl-3.5 font-body text-sm font-semibold text-charcoal sm:text-base"
      >
        {flag && <span className="text-base leading-none">{flag}</span>}
        {dialCode}
      </span>
      <TextInput
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        className={cn(flag ? "pl-[6.25rem]" : "pl-[4.75rem]", className)}
        {...props}
      />
    </div>
  );
}
