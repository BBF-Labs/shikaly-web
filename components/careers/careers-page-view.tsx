"use client";

import { ArrowUpRight, Eye, HandHeart, Rocket } from "lucide-react";

import { ChapterHero } from "@/components/landing/home/chapter-hero";
import { PublicPageShell } from "@/components/layout";
import Link from "next/link";

import { ApplyForm } from "./apply-form";
import { CAREER_TRACKS } from "@/lib/careers";

const TRACK_TONES = {
  ember: "bg-(--lp-ember) text-(--lp-ember-ink)",
  green: "bg-(--lp-green) text-(--lp-green-ink)",
  mint: "bg-(--lp-mint) text-(--lp-mint-ink)",
};

const REASONS = [
  {
    icon: Rocket,
    title: "Build something shops use daily",
    body: "Every release goes to real counters in Ghana, from pharmacies to market stalls. You see the effect of your work quickly.",
    tone: "bg-(--lp-ember) text-(--lp-ember-ink)",
  },
  {
    icon: Eye,
    title: "See the whole picture",
    body: "We are a small team, so you are close to the product, the customers and the decisions, not a few steps away.",
    tone: "bg-(--lp-green) text-(--lp-green-ink)",
  },
  {
    icon: HandHeart,
    title: "Care about the details",
    body: "Plain words, honest money, and software that keeps working when the network does not. Small details are the job.",
    tone: "bg-(--lp-mint) text-(--lp-mint-ink)",
  },
];

export function CareersPageView() {
  return (
    <PublicPageShell>
      <main>
        <ChapterHero
          tone="mint"
          scene="careers"
          title="Build the till shops rely on."
          intro="We are a small team in Accra making point of sale simple for Ghanaian shops. We are hiring in marketing, people and HR, and creators."
        />

        <section className="p-2">
          <h2 data-reveal="0" className="lp-head px-4 py-10 text-[clamp(2.25rem,4.4vw,4.5rem)]">
            Why work with us
          </h2>
          <ul className="grid gap-2 md:grid-cols-3">
            {REASONS.map((reason, i) => (
              <li
                key={reason.title}
                data-reveal={String(i)}
                className={`flex min-h-80 flex-col justify-between gap-10 rounded-[1.25rem] p-6 ${reason.tone}`}
              >
                <reason.icon className="size-10" aria-hidden="true" />
                <div>
                  <p className="text-[26px] leading-tight font-semibold">{reason.title}</p>
                  <p className="mt-3 text-[18px]">{reason.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section id="roles" className="scroll-mt-20 p-2">
          <h2 data-reveal="0" className="lp-head px-4 py-10 text-[clamp(2.25rem,4.4vw,4.5rem)]">
            Open roles
          </h2>
          <ul className="grid gap-2 md:grid-cols-3">
            {CAREER_TRACKS.map((track, i) => (
              <li key={track.slug} data-reveal={String(i)}>
                <Link
                  href={`/careers/${track.slug}`}
                  className={`lp-lift group flex min-h-80 flex-col justify-between gap-10 rounded-[1.25rem] p-6 ${TRACK_TONES[track.tone]}`}
                >
                  <span className="flex items-start justify-between">
                    <span className="rounded-full bg-(--lp-ink) px-4 py-1.5 text-[16px] font-medium text-(--lp-bg)">
                      Open now
                    </span>
                    <span className="flex size-12 items-center justify-center rounded-full bg-(--lp-ink) text-(--lp-bg) transition-transform duration-200 group-hover:rotate-45">
                      <ArrowUpRight className="size-6" aria-hidden="true" />
                    </span>
                  </span>
                  <span>
                    <span className="block text-[clamp(1.75rem,2.6vw,2.5rem)] leading-tight font-semibold tracking-[-0.03em]">
                      {track.title}
                    </span>
                    <span className="mt-2 block text-[19px]">{track.short}</span>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-[18px] font-semibold underline decoration-2 underline-offset-4">
                      See the role
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <ApplyForm />
      </main>
    </PublicPageShell>
  );
}
