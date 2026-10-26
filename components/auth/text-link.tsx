import Link from "next/link";

import { cn } from "@/lib/utils";

/** An inline ember link ("Sign in", "Forgot password?"). */
export function TextLink({ className, ...props }: React.ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        "rounded-sm font-semibold text-(--lp-ink) underline decoration-2 underline-offset-4 outline-none hover:text-(--lp-letter-ember) focus-visible:ring-2 focus-visible:ring-(--lp-ink)",
        className,
      )}
      {...props}
    />
  );
}

/** A muted centred line that usually ends in a `TextLink`: "New to Shikaly? Create an account". */
export function PromptLine({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p className={cn("text-center text-[17px] text-(--lp-muted)", className)}>
      {children}
    </p>
  );
}
