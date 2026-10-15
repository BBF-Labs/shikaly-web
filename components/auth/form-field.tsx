import { cn } from "@/lib/utils";

export interface FormFieldProps {
  label: string;
  htmlFor: string;
  /** The validation message; also what `TextInput`'s `aria-describedby` should point at. */
  error?: string;
  /** Something to the right of the label, like "Forgot password?". */
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

/** The id `FormField` gives its error message, for the input's `aria-describedby`. */
export function fieldErrorId(htmlFor: string): string {
  return `${htmlFor}-error`;
}

/** A label, its control and its error, stacked. */
export function FormField({ label, htmlFor, error, action, children, className }: FormFieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5 sm:gap-2", className)}>
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={htmlFor} className="font-body text-xs sm:text-sm font-semibold text-charcoal">
          {label}
        </label>
        {action && <div className="text-xs sm:text-sm">{action}</div>}
      </div>
      {children}
      {error && (
        <p id={fieldErrorId(htmlFor)} className="font-body text-xs sm:text-sm text-alert-ink">
          {error}
        </p>
      )}
    </div>
  );
}

/** The white, borderless field of the account screens. Pass `invalid` to mark it in error. */
export function TextInput({
  className,
  invalid,
  ...props
}: React.ComponentProps<"input"> & { invalid?: boolean }) {
  return (
    <input
      aria-invalid={invalid || undefined}
      aria-describedby={invalid && props.id ? fieldErrorId(props.id) : undefined}
      className={cn(
        "h-12 sm:h-12.5 lg:h-12 xl:h-12.5 w-full min-w-0 rounded-xl sm:rounded-2xl bg-white px-4 font-body text-sm sm:text-base text-charcoal shadow-[0_1px_2px_rgb(29_30_27/0.04)] ring-1 ring-inset ring-charcoal/10 transition-shadow outline-none placeholder:text-stone/80 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ember disabled:opacity-60 aria-invalid:ring-2 aria-invalid:ring-inset aria-invalid:ring-alert-ink/70",
        className,
      )}
      {...props}
    />
  );
}
