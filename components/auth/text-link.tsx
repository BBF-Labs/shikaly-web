import Link from "next/link";

import { cn } from "@/lib/utils";

/** An inline ember link ("Sign in", "Forgot password?"). */
export function TextLink({ className, ...props }: React.ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        "rounded-sm font-body font-semibold text-ember underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ember/40",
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
    <p className={cn("text-center font-body text-[0.9375rem] text-stone", className)}>
      {children}
    </p>
  );
}
