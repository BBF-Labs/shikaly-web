"use client";

import Link from "next/link";
import { Check } from "lucide-react";

import { ChapterHero } from "@/components/landing/home/chapter-hero";
import { PublicPageShell } from "@/components/layout";
import type { ICareerTrack } from "@/lib/careers";

import { ApplyForm } from "./apply-form";

const TILE_TONES = [
  "bg-(--lp-surface) text-(--lp-ink)",
  "bg-(--lp-ember) text-(--lp-ember-ink)",
  "bg-(--lp-mint) text-(--lp-mint-ink)",
  "bg-(--lp-green) text-(--lp-green-ink)",
];

export function CareerTrackView({ track }: { track: ICareerTrack }) {
  return (
    <PublicPageShell>
      <main>
        <ChapterHero tone={track.tone} scene={track.scene} title={track.headline} intro={track.intro}>
          <Link
            href="/careers"
            className="inline-flex min-h-11 items-center text-[18px] font-medium underline decoration-2 underline-offset-4"
          >
            ← All careers
          </Link>
        </ChapterHero>

        <section className="p-2">
          <h2 data-reveal="0" className="lp-head px-4 py-10 text-[clamp(2.25rem,4.4vw,4.5rem)]">
            What you would do
          </h2>
          <ul className="grid gap-2 md:grid-cols-2">
            {track.doing.map((item, i) => (
              <li
                key={item.title}
                data-reveal={String(i % 4)}
                className={`flex min-h-64 flex-col justify-between gap-8 rounded-[1.25rem] p-6 ${TILE_TONES[i % TILE_TONES.length]}`}
              >
                <p className="text-[26px] leading-tight font-semibold tracking-[-0.02em]">{item.title}</p>
                <p className="max-w-[44ch] text-[19px]">{item.body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="grid gap-2 p-2 lg:grid-cols-12">
          <div
            data-reveal="0"
            className="flex flex-col justify-between gap-8 rounded-[1.25rem] bg-(--lp-black) p-6 text-(--lp-black-ink) lg:col-span-5 lg:p-10"
          >
            <h2 className="lp-head text-[clamp(2.25rem,4vw,4rem)]">Who we look for</h2>
            <p className="max-w-[34ch] text-[19px]">
              No perfect checklist. If most of this sounds like you, write to us.
            </p>
          </div>
          <ul data-reveal="1" className="grid gap-2 lg:col-span-7">
            {track.lookingFor.map((line) => (
              <li
                key={line}
                className="flex items-center gap-4 rounded-[1.25rem] bg-(--lp-surface) p-5 text-[19px]"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-(--lp-ember) text-(--lp-ember-ink)">
                  <Check className="size-5" aria-hidden="true" />
                </span>
                {line}
              </li>
            ))}
          </ul>
        </section>

        <ApplyForm
          heading={track.heading}
          intro={track.applyIntro}
          defaultInterest={track.interest}
          interestPlaceholder="What would you like to do?"
        />
      </main>
    </PublicPageShell>
  );
}
