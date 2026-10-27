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
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={htmlFor} className="text-[16px] font-medium text-(--lp-ink)">
          {label}
        </label>
        {action && <div className="text-[16px]">{action}</div>}
      </div>
      {children}
      {error && (
        <p id={fieldErrorId(htmlFor)} className="text-[16px] text-(--lp-danger)">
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
        "h-14 w-full min-w-0 rounded-[0.75rem] border-[1.5px] border-(--lp-ink)/35 bg-(--lp-surface) px-4 text-[18px] text-(--lp-ink) transition-colors duration-150 outline-none placeholder:text-(--lp-muted) hover:border-(--lp-ink)/60 focus-visible:border-(--lp-ink) focus-visible:ring-2 focus-visible:ring-(--lp-ink) disabled:opacity-60 aria-invalid:ring-2 aria-invalid:ring-(--lp-danger)",
        className,
      )}
      {...props}
    />
  );
}
