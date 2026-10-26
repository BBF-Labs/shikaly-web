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
}

/** The landing hero's skeleton for account screens: one big colour chapter with the form on a tile, and no site navigation. */
export function AuthChapter({ tone, title, intro, aside, children }: AuthChapterProps) {
  const t = TONES[tone];
  return (
    <div className="grid min-h-dvh bg-(--lp-bg) p-2 text-(--lp-ink)">
      <section
        className={cn(
          "relative flex flex-col overflow-hidden rounded-[1.25rem] lg:min-h-[calc(100dvh-1rem)]",
          t.panel,
        )}
      >
        <Cowrie
          fill={t.shape}
          slit={t.slit}
          className="pointer-events-none absolute -right-24 -bottom-24 h-[26rem] w-auto rotate-[14deg] lg:-top-[10%] lg:-right-[6%] lg:bottom-auto lg:h-[120%]"
        />
        <div className="relative px-6 pt-6 lg:px-14 lg:pt-10">
          <BrandLockup inverse size="md" wrapperClassName="lp-logo-on-dark self-start" />
          <BrandLockup size="md" wrapperClassName="lp-logo-on-light self-start" />
        </div>
        <div className="relative grid flex-1 items-center gap-10 px-6 py-6 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:px-14">
          <div>
            <h1 className="lp-display text-[clamp(2.75rem,6.2vw,6.5rem)]">{title}</h1>
            {intro && <p className="lp-lead mt-6 max-w-[34ch]">{intro}</p>}
            {aside && <div className="mt-8 hidden max-w-md md:block">{aside}</div>}
          </div>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
            className="w-full max-w-[34rem] justify-self-center rounded-[1.25rem] bg-(--lp-bg) p-6 text-(--lp-ink) sm:p-8 lg:justify-self-end lg:p-8"
          >
            {children}
          </motion.div>
        </div>
      </section>
    </div>
  );
}
