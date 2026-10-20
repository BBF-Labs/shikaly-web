import type { ReactNode } from "react";

export interface PageHeroProps {
  eyebrow: string;
  title: ReactNode;
  intro: string;
}

/** The headline block at the top of a dedicated public page, in the landing page's style. */
export function PageHero({ eyebrow, title, intro }: PageHeroProps) {
  return (
    <section className="bg-[#FAF7F2] pt-20 sm:pt-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <div className="max-w-3xl">
          <div className="mb-3 text-xs font-extrabold uppercase tracking-wider text-[#EA580C] sm:text-[13px]">
            ✦ {eyebrow}
          </div>
          <h1 className="text-4xl font-extrabold leading-[1.12] tracking-tight text-[#141514] sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          <p className="mt-5 text-base leading-relaxed text-[#555655] sm:text-lg">
            {intro}
          </p>
        </div>
      </div>
    </section>
  );
}
