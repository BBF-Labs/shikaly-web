import { cn } from "@/lib/utils";

/** A quiet centred line between two ways of doing the same thing ("or", "or try another way"). */
export function TextDivider({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <p className={cn("text-center text-[16px] text-(--lp-muted)", className)}>{children}</p>;
}
