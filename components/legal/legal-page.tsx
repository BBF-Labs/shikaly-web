"use client";

import Link from "next/link";

import { LandingFooter, LandingHeader } from "@/components/landing";
import { useIsHydrated } from "@/hooks/use-is-hydrated";
import { useProfileQuery } from "@/hooks/use-profile";
import { useAuthStore } from "@/lib";

export interface LegalSection {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
  /** A page to send the reader to, rendered as a next/link after the text. */
  link?: { href: string; label: string };
}

export interface LegalPageProps {
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}

export function LegalPage({ title, updated, intro, sections }: LegalPageProps) {
  const hydrated = useIsHydrated();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const signedIn = hydrated && isAuthenticated;
  const profileQuery = useProfileQuery(signedIn);
  const user = profileQuery.data
    ? { name: profileQuery.data.name, email: profileQuery.data.email }
    : null;

  return (
    <div className="relative min-h-screen bg-[#FAF7F2] font-sans text-[#141514] antialiased selection:bg-[#EA580C]/20 selection:text-[#EA580C]">
      <LandingHeader
        isAuthenticated={signedIn}
        user={user}
        onSignOut={clearAuth}
      />

      <main className="bg-[#FAF7F2] py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <div className="mb-14 grid grid-cols-1 items-end gap-8 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-7">
              <div className="mb-3 text-xs font-extrabold uppercase tracking-wider text-[#EA580C] sm:text-[13px]">
                ✦ Legal
              </div>
              <h1 className="text-4xl font-extrabold leading-[1.12] tracking-tight text-[#141514] sm:text-5xl lg:text-6xl">
                {title}
              </h1>
              <p className="mt-3 text-sm text-[#555655]">
                Last updated {updated}
              </p>
            </div>
            <p className="text-base leading-relaxed text-[#555655] sm:text-lg lg:col-span-5">
              {intro}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
            <nav
              aria-label="On this page"
              className="h-fit rounded-3xl border-[1.5px] border-[#E5DFD3] bg-white p-6 lg:sticky lg:top-24 lg:col-span-4"
            >
              <p className="mb-3 text-xs font-extrabold uppercase tracking-wider text-[#555655]">
                Contents
              </p>
              <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm font-medium">
                {sections.map((section, index) => (
                  <li key={section.title}>
                    <a
                      className="transition-colors hover:text-[#EA580C]"
                      href={`#section-${index + 1}`}
                    >
                      {section.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            <div className="flex flex-col gap-6 lg:col-span-8">
              {sections.map((section, index) => (
                <section
                  key={section.title}
                  id={`section-${index + 1}`}
                  className="scroll-mt-24 rounded-3xl border-[1.5px] border-[#E5DFD3] bg-white p-6 sm:p-8"
                >
                  <h2 className="text-xl font-extrabold tracking-tight text-[#141514] sm:text-2xl">
                    {index + 1}. {section.title}
                  </h2>
                  {section.paragraphs?.map((text) => (
                    <p
                      key={text}
                      className="mt-3 text-[15px] leading-relaxed text-[#444544] sm:text-base"
                    >
                      {text}
                    </p>
                  ))}
                  {section.bullets && (
                    <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-[#444544] sm:text-base">
                      {section.bullets.map((text) => (
                        <li key={text}>{text}</li>
                      ))}
                    </ul>
                  )}
                  {section.link && (
                    <Link
                      href={section.link.href}
                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[#EA580C] transition-colors hover:underline"
                    >
                      {section.link.label}
                    </Link>
                  )}
                </section>
              ))}
            </div>
          </div>
        </div>
      </main>

      <LandingFooter />
    </div>
  );
}
