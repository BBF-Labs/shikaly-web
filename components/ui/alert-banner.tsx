import { cn } from "@/lib/utils";

type AlertBannerVariant = "error" | "warning" | "info" | "success";

const VARIANT_STYLES: Record<AlertBannerVariant, string> = {
  error: "border-destructive/20 bg-destructive/10 text-destructive",
  warning: "border-warning/30 bg-warning/10 text-warning",
  info: "border-info/20 bg-info/10 text-info",
  success:
    "border-emerald-600/20 bg-emerald-600/10 text-emerald-700 dark:text-emerald-400",
};

interface AlertBannerProps extends Omit<React.ComponentProps<"div">, "title"> {
  variant: AlertBannerVariant;
  title?: React.ReactNode;
  /** One message renders as a line; more than one renders as a bulleted list. */
  messages?: string[];
}

/**
 * Reusable inline status banner (error / warning / info / success) driven by
 * the semantic color tokens in globals.css, so every surface that needs to
 * tell the user "here's what's going on" looks and themes consistently.
 */
function AlertBanner({
  variant,
  title,
  messages,
  className,
  children,
  ...props
}: AlertBannerProps) {
  const hasMessages = !!messages?.length;

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={cn(
        "rounded-md border px-4 py-3 text-sm",
        VARIANT_STYLES[variant],
        className,
      )}
      {...props}
    >
      {title && (
        <p data-slot="alert-banner-title" className="font-medium">
          {title}
        </p>
      )}
      {hasMessages &&
        (messages!.length === 1 ? (
          <p data-slot="alert-banner-message" className={cn(title && "mt-1")}>
            {messages![0]}
          </p>
        ) : (
          <ul
            data-slot="alert-banner-message"
            className={cn(title && "mt-1", "ml-4 list-disc space-y-0.5")}
          >
            {messages!.map((message, index) => (
              <li key={index}>{message}</li>
            ))}
          </ul>
        ))}
      {children}
    </div>
  );
}

export { AlertBanner };
export type { AlertBannerVariant };
