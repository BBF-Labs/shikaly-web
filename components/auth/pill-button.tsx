import { cva, type VariantProps } from "class-variance-authority";
import { ArrowRight, LoaderCircle } from "lucide-react";
import Link from "next/link";

import { cn } from "@/lib/utils";

const pillButtonVariants = cva(
  "pressable inline-flex w-full items-center justify-center gap-2 rounded-full font-body font-semibold whitespace-nowrap outline-none focus-visible:ring-4 disabled:pointer-events-none disabled:opacity-60 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-ember text-white hover:bg-ember-hover focus-visible:ring-ember/30",
        dark: "bg-charcoal text-white hover:bg-charcoal/90 focus-visible:ring-charcoal/25",
        outline:
          "border-[1.5px] border-charcoal bg-white text-charcoal hover:bg-sand focus-visible:ring-charcoal/15",
        soft: "bg-mint text-mint-ink hover:bg-mint/70 focus-visible:ring-mint-ink/20",
      },
      size: {
        lg: "h-13 px-6 text-base",
        md: "h-11 px-4 text-[0.9375rem]",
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
