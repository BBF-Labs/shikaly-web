import { cva, type VariantProps } from "class-variance-authority";
import { ArrowRight, LoaderCircle } from "lucide-react";
import Link from "next/link";

import { cn } from "@/lib/utils";

const pillButtonVariants = cva(
  "lp-btn inline-flex w-full items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-(--lp-ink) focus-visible:ring-offset-2 focus-visible:ring-offset-(--lp-bg) disabled:pointer-events-none disabled:opacity-60 [&_svg]:size-5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-(--lp-ember) text-(--lp-ember-ink) hover:brightness-105",
        dark: "bg-(--lp-ink) text-(--lp-bg) hover:opacity-90",
        outline: "bg-(--lp-raise) text-(--lp-ink) hover:bg-(--lp-surface)",
        soft: "bg-(--lp-mint) text-(--lp-mint-ink) hover:brightness-95",
      },
      size: {
        lg: "h-14 px-7 text-[18px]",
        md: "h-12 px-5 text-[17px]",
      },
    },
    defaultVariants: { variant: "primary", size: "lg" },
  },
);

type PillButtonStyleProps = VariantProps<typeof pillButtonVariants> & {
  /** Leading icon, e.g. a fingerprint for passkeys. */
  icon?: React.ReactNode;
  /** Trailing arrow, for the step-forward action. */
  arrow?: boolean;
};

function PillButtonContent({
  icon,
  arrow,
  pending,
  children,
}: {
  icon?: React.ReactNode;
  arrow?: boolean;
  pending?: boolean;
  children: React.ReactNode;
}) {
  return (
    <>
      {pending ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : icon}
      <span className="truncate">{children}</span>
      {arrow && <ArrowRight aria-hidden="true" />}
    </>
  );
}

export type PillButtonProps = React.ComponentProps<"button"> &
  PillButtonStyleProps & {
    /** Shows a spinner in place of the icon and disables the button. */
    pending?: boolean;
  };

/** The rounded, full-width action used across the account screens. */
export function PillButton({
  className,
  variant,
  size,
  icon,
  arrow,
  pending,
  disabled,
  children,
  type = "button",
  ...props
}: PillButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || pending}
      aria-busy={pending || undefined}
      className={cn(pillButtonVariants({ variant, size }), className)}
      {...props}
    >
      <PillButtonContent icon={icon} arrow={arrow} pending={pending}>
        {children}
      </PillButtonContent>
    </button>
  );
}

export type PillButtonLinkProps = React.ComponentProps<typeof Link> & PillButtonStyleProps;

/** `PillButton`'s look on a link, for actions that navigate. */
export function PillButtonLink({
  className,
  variant,
  size,
  icon,
  arrow,
  children,
  ...props
}: PillButtonLinkProps) {
  return (
    <Link className={cn(pillButtonVariants({ variant, size }), className)} {...props}>
      <PillButtonContent icon={icon} arrow={arrow}>
        {children}
      </PillButtonContent>
    </Link>
  );
}
