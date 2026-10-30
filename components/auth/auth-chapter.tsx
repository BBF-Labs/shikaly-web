"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

import { Cowrie } from "@/components/landing/home/cowrie";
import { BrandLockup } from "@/components/layout";
import { cn } from "@/lib/utils";

const TONES = {
  ember: { panel: "bg-(--lp-ember) text-(--lp-ember-ink)", shape: "var(--lp-mint)", slit: "var(--lp-ember)" },
  green: { panel: "bg-(--lp-green) text-(--lp-green-ink)", shape: "var(--lp-ember)", slit: "var(--lp-green)" },
  mint: { panel: "bg-(--lp-mint) text-(--lp-mint-ink)", shape: "var(--lp-ember)", slit: "var(--lp-mint)" },
} as const;

export interface AuthChapterProps {
  tone: keyof typeof TONES;
  title: ReactNode;
  intro?: ReactNode;
  aside?: ReactNode;
  children: ReactNode;
  compact?: boolean;
}

/** The landing hero's skeleton for account screens: one big colour chapter with the form on a tile, and no site navigation. */
export function AuthChapter({ tone, title, intro, aside, children, compact = false }: AuthChapterProps) {
  const t = TONES[tone];
  return (
    <div className={cn("grid bg-(--lp-bg) p-2 text-(--lp-ink)", compact ? "min-h-0" : "min-h-dvh")}>
      <section className={cn("relative flex min-h-[calc(100dvh-1rem)] flex-col overflow-clip rounded-[1.25rem] lg:min-h-[calc(100dvh-1rem)]", t.panel)}>
        <Cowrie
          fill={t.shape}
          slit={t.slit}
          className="pointer-events-none absolute -right-24 -bottom-24 h-[26rem] w-auto rotate-[14deg] lg:-top-[10%] lg:-right-[6%] lg:bottom-auto lg:h-[120%]"
        />
        <div className={cn("relative px-6 pt-6 lg:px-14 lg:pt-10", compact && "px-4 pt-4 lg:px-8 lg:pt-6")}>
          <BrandLockup inverse size="md" wrapperClassName="lp-logo-on-dark self-start" />
          <BrandLockup size="md" wrapperClassName="lp-logo-on-light self-start" />
        </div>
        <div className={cn("relative grid flex-1 items-center gap-10 px-6 py-6 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:px-14", compact && "gap-4 px-4 py-4 lg:grid-cols-[1fr_1.1fr] lg:gap-8 lg:px-8 lg:py-5")}>
          <div>
            <h1 className={cn("lp-display text-[clamp(2.75rem,6.2vw,6.5rem)]", compact && "text-[clamp(2rem,4vw,4rem)]")}>{title}</h1>
            {intro && <p className={cn("lp-lead mt-6 max-w-[34ch]", compact && "mt-3 max-w-[42ch] text-[1rem]")}>{intro}</p>}
            {aside && <div className="mt-8 hidden max-w-md md:block">{aside}</div>}
          </div>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
            className={cn("w-full max-w-[34rem] justify-self-center rounded-[1.25rem] bg-(--lp-bg) p-6 text-(--lp-ink) sm:p-8 lg:justify-self-end lg:p-8", compact && "max-w-[38rem] p-3 sm:p-4 lg:p-5")}
          >
            {children}
          </motion.div>
        </div>
      </section>
    </div>
  );
}
