import { BrandLockup } from "@/components/layout";
import { PUBLIC_INFO } from "@/lib";
import { cn } from "@/lib/utils";

import { Eyebrow } from "./eyebrow";

const TONES = {
  ember: { panel: "bg-ember", eyebrow: "text-ember-soft", footer: "text-white/75" },
  forest: { panel: "bg-forest", eyebrow: "text-ember", footer: "text-forest-muted" },
} as const;

export interface AuthBrandPanelProps {
  tone: keyof typeof TONES;
  eyebrow: React.ReactNode;
  title: React.ReactNode;
  /** Supporting content under the title (a line of copy, the step list). Shown from `md` up. */
  children?: React.ReactNode;
  className?: string;
}

/**
 * The coloured half of a split account screen: wordmark, kicker, a large headline and supporting
 * content, with the copyright pinned to the bottom on desktop. On phones it collapses to a compact
 * header above the form.
 */
export function AuthBrandPanel({ tone, eyebrow, title, children, className }: AuthBrandPanelProps) {
  const colours = TONES[tone];
  return (
    <section
      className={cn(
        "flex h-full flex-col rounded-[1.75rem] p-6 text-white sm:p-10 lg:rounded-[2.25rem] lg:px-14 lg:py-16",
        colours.panel,
        className,
      )}
    >
      <BrandLockup inverse size="md" wrapperClassName="self-start" />

      <div className="mt-8 flex flex-col gap-4 sm:mt-12 lg:my-auto lg:gap-6 lg:py-12">
        <Eyebrow className={colours.eyebrow}>{eyebrow}</Eyebrow>
        <h2 className="max-w-xl font-display text-[1.75rem] leading-[1.08] font-extrabold tracking-tight text-balance sm:text-4xl lg:text-5xl lg:text-wrap">
          {title}
        </h2>
        {children && <div className="mt-2 hidden md:block lg:mt-4">{children}</div>}
      </div>

      <p className={cn("hidden font-body text-sm lg:block", colours.footer)}>
        © {new Date().getFullYear()} {PUBLIC_INFO.COMPANY_NAME}
      </p>
    </section>
  );
}
