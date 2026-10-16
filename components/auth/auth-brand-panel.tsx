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
        "relative flex h-full w-full min-w-0 flex-col overflow-hidden rounded-[1.75rem] p-6 text-white sm:p-10 lg:rounded-[2rem] lg:px-8 lg:py-7 xl:rounded-[2.25rem] xl:px-12 xl:py-10",
        colours.panel,
        className,
      )}
    >
      <BrandLockup inverse size="md" wrapperClassName="self-start shrink-0" />

      <div className="mt-6 flex w-full min-w-0 flex-col gap-3.5 sm:mt-10 lg:my-auto lg:gap-4 xl:gap-6 lg:py-2 xl:py-4">
        <Eyebrow className={colours.eyebrow}>{eyebrow}</Eyebrow>
        <h2 className="max-w-xl font-display text-[1.75rem] leading-[1.08] font-extrabold tracking-tight text-balance sm:text-4xl lg:text-[2.25rem] xl:text-5xl lg:text-wrap">
          {title}
        </h2>
        {children && <div className="mt-1 hidden w-full min-w-0 md:block lg:mt-2 xl:mt-4">{children}</div>}
      </div>

      <p className={cn("hidden font-body text-xs xl:text-sm lg:block shrink-0", colours.footer)}>
        © {new Date().getFullYear()} {PUBLIC_INFO.COMPANY_NAME}
      </p>
    </section>
  );
}
