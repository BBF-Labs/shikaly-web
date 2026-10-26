import type { ReactNode } from "react";

import { Cowrie } from "./cowrie";
import { HeroScene, type HeroSceneKey } from "./hero-scene";

export type ChapterTone = "ember" | "green" | "mint" | "black";

const TONES: Record<ChapterTone, { box: string; shape: string; slit: string }> =
  {
    ember: {
      box: "bg-(--lp-ember) text-(--lp-ember-ink)",
      shape: "var(--lp-mint)",
      slit: "var(--lp-ember)",
    },
    green: {
      box: "bg-(--lp-green) text-(--lp-green-ink)",
      shape: "var(--lp-ember)",
      slit: "var(--lp-green)",
    },
    mint: {
      box: "bg-(--lp-mint) text-(--lp-mint-ink)",
      shape: "var(--lp-ember)",
      slit: "var(--lp-mint)",
    },
    black: {
      box: "bg-(--lp-black) text-(--lp-black-ink)",
      shape: "var(--lp-mint)",
      slit: "#141514",
    },
  };

export interface ChapterHeroProps {
  title: string;
  intro?: string;
  tone?: ChapterTone;
  size?: "lg" | "md";
  scene?: HeroSceneKey;
  children?: ReactNode;
}

export function ChapterHero({
  title,
  intro,
  tone = "ember",
  size = "lg",
  scene,
  children,
}: ChapterHeroProps) {
  const t = TONES[tone];
  return (
    <section className="p-2 pt-0">
      <div
        className={`relative flex min-h-[calc(100svh-6rem)] flex-col justify-end overflow-hidden rounded-[1.25rem] p-5 lg:p-10 ${scene ? "pt-36 lg:pt-10" : ""} ${t.box}`}
      >
        {scene ? (
          <HeroScene
            kind={scene}
            tone={tone}
            className="pointer-events-none absolute top-0 right-0 h-32 w-full lg:inset-y-0 lg:h-full lg:w-[46%]"
          />
        ) : (
          <Cowrie
            fill={t.shape}
            slit={t.slit}
            className="pointer-events-none absolute -top-10 -right-16 h-[24rem] w-auto rotate-[14deg] lg:-top-[6%] lg:-right-[4%] lg:h-[105%]"
          />
        )}
        <div className="relative lg:max-w-[58%]">
          <h1
            data-reveal="0"
            className={`lp-display ${
              size === "lg"
                ? "text-[clamp(2.75rem,6.6vw,7rem)]"
                : "text-[clamp(2rem,4.4vw,4.5rem)]"
            }`}
          >
            {title}
          </h1>
        </div>
        {intro && (
          <p
            data-reveal="1"
            className="lp-lead relative mt-6 max-w-[40ch] lg:max-w-[50%]"
          >
            {intro}
          </p>
        )}
        {children && (
          <div data-reveal="2" className="relative mt-6 lg:max-w-[52%]">
            {children}
          </div>
        )}
      </div>
    </section>
  );
}
