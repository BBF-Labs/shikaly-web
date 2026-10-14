import { cn } from "@/lib/utils";

/** The four-point star from the Shikaly wordmark; takes the current text colour. */
export function SparkleIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn("inline-block size-[0.8em] shrink-0", className)}
    >
      <path
        fill="currentColor"
        d="M12 0c.9 6.6 5.4 11.1 12 12-6.6.9-11.1 5.4-12 12-.9-6.6-5.4-11.1-12-12C6.6 11.1 11.1 6.6 12 0Z"
      />
    </svg>
  );
}
