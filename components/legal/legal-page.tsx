import type { ReactNode } from "react";
import Link from "next/link";

import type { HeroSceneKey } from "@/components/landing/home/hero-scene";
import { ChapterHero } from "@/components/landing/home/chapter-hero";
import { PublicPageShell } from "@/components/layout";

export interface LegalSection {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
  link?: { href: string; label: string };
}

export interface LegalPageProps {
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
  after?: ReactNode;
  scene?: HeroSceneKey;
}

export function LegalPage({ title, updated, intro, sections, after, scene = "legal" }: LegalPageProps) {
  return (
    <PublicPageShell>
      <main>
        <ChapterHero
          tone="black"
          scene={scene}
          title={title}
          intro={`${intro} Last updated ${updated}.`}
        />
        <div className="grid gap-2 p-2 lg:grid-cols-12">
          <nav
            aria-label="On this page"
            data-reveal="0"
            className="h-fit rounded-[1.25rem] bg-(--lp-surface) p-6 lg:sticky lg:top-24 lg:col-span-4"
          >
            <p className="mb-2 text-[18px] font-semibold">Contents</p>
            <ul>
              {sections.map((section, index) => (
                <li key={section.title}>
                  <a
                    className="inline-flex min-h-11 items-center text-[18px] hover:underline"
                    href={`#section-${index + 1}`}
                  >
                    {section.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="grid gap-2 lg:col-span-8">
            {sections.map((section, index) => (
              <section
                key={section.title}
                id={`section-${index + 1}`}
                data-reveal="0"
                className="scroll-mt-24 rounded-[1.25rem] bg-(--lp-surface) p-6 lg:p-8"
              >
                <h2 className="text-[clamp(1.5rem,2.4vw,2.25rem)] leading-tight font-semibold tracking-[-0.02em]">
                  {section.title}
                </h2>
                {section.paragraphs?.map((text) => (
                  <p key={text} className="mt-4 max-w-[64ch] text-[18px]">
                    {text}
                  </p>
                ))}
                {section.bullets && (
                  <ul className="mt-4 max-w-[64ch] list-disc space-y-2 pl-5 text-[18px]">
                    {section.bullets.map((text) => (
                      <li key={text}>{text}</li>
                    ))}
                  </ul>
                )}
                {section.link && (
                  <Link
                    href={section.link.href}
                    className="mt-5 inline-flex min-h-11 items-center rounded-full bg-(--lp-black) px-6 text-[18px] font-medium text-(--lp-black-ink) transition-colors duration-150 hover:bg-[#2a2b2a]"
                  >
                    {section.link.label}
                  </Link>
                )}
              </section>
            ))}
            {after}
          </div>
        </div>
      </main>
    </PublicPageShell>
  );
}
