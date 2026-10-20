"use client";

import { Download, Laptop, Monitor, Smartphone, Terminal } from "lucide-react";
import { useEffect, useState } from "react";

import { PageHero } from "@/components/landing";
import { PublicPageShell } from "@/components/layout";
import { ButtonLink } from "@/components/ui/button";
import {
  DESKTOP_PLATFORMS,
  DESKTOP_RELEASES_URL,
  detectOs,
  recommendedPlatform,
  ROUTES,
  type IDesktopPlatform,
  type IDesktopRelease,
  type TDetectedOs,
  type TDesktopPlatform,
} from "@/lib";
import { cn } from "@/lib/utils";

const OS_ICONS = { windows: Monitor, mac: Laptop, linux: Terminal } as const;

interface INavigatorWithHints extends Navigator {
  userAgentData?: { getHighEntropyValues: (hints: string[]) => Promise<{ architecture?: string }> };
}

export interface DownloadPageViewProps {
  release: IDesktopRelease | null;
}

export function DownloadPageView({ release }: DownloadPageViewProps) {
  const [os, setOs] = useState<TDetectedOs>("unknown");
  const [architecture, setArchitecture] = useState<string | null>(null);

  useEffect(() => {
    const nav = navigator as INavigatorWithHints;
    setOs(detectOs({ userAgent: nav.userAgent, platform: nav.platform, maxTouchPoints: nav.maxTouchPoints }));
    // Chromium browsers can say whether a Mac has an Intel or Apple chip; others can't.
    nav.userAgentData?.getHighEntropyValues(["architecture"]).then((hints) => setArchitecture(hints.architecture ?? null)).catch(() => undefined);
  }, []);

  const recommendedId = recommendedPlatform(os, architecture);
  const recommended = DESKTOP_PLATFORMS.find((platform) => platform.id === recommendedId) ?? null;
  const others = DESKTOP_PLATFORMS.filter((platform) => platform.id !== recommendedId);
  const hrefFor = (id: TDesktopPlatform) => release?.assets[id]?.url ?? DESKTOP_RELEASES_URL;
  const sizeFor = (id: TDesktopPlatform) => release?.assets[id]?.sizeMb;

  return (
    <PublicPageShell>
      <main>
        <PageHero
          eyebrow="Download"
          title={
            <>
              Shikaly for your <span className="text-[#EA580C]">computer.</span>
            </>
          }
          intro="The desktop app keeps selling when the internet is down, prints receipts straight to your printer, and works with a barcode scanner out of the box."
        />

        <section className="bg-[#FAF7F2] py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-6 lg:px-12">
            {os === "mobile" ? (
              <div className="rounded-[1.75rem] bg-white p-6 shadow-[0_1px_2px_rgb(29_30_27/0.04)] sm:p-8">
                <Smartphone className="size-8 text-[#EA580C]" aria-hidden="true" />
                <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-[#141514]">The desktop app is for computers</h2>
                <p className="mt-2 max-w-xl text-[#555655]">
                  On your phone or tablet, open Shikaly in your browser and add it to your home screen. It works like an app.
                </p>
                <ButtonLink href={ROUTES.SIGN_IN} variant="forest" size="lg" className="mt-5">
                  Open Shikaly
                </ButtonLink>
              </div>
            ) : (
              <div className="rounded-[1.75rem] bg-white p-6 shadow-[0_1px_2px_rgb(29_30_27/0.04)] sm:p-10">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#EA580C]">
                  {recommended ? "Recommended for you" : "Choose your computer"}
                </p>
                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#141514] sm:text-4xl">
                  {recommended ? `Shikaly for ${recommended.label}` : "Pick your download"}
                </h2>
                <p className="mt-2 text-[#555655]">
                  {recommended
                    ? recommended.detail
                    : "We couldn't tell which computer you're on, so choose the one that matches below."}
                  {release?.version ? ` · Version ${release.version}` : ""}
                </p>
                {recommended && (
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <ButtonLink href={hrefFor(recommended.id)} variant="forest" size="lg">
                      <Download aria-hidden="true" />
                      <span>
                        Download{sizeFor(recommended.id) ? ` (${sizeFor(recommended.id)} MB)` : ""}
                      </span>
                    </ButtonLink>
                  </div>
                )}
                {!release && (
                  <p className="mt-3 text-sm text-[#555655]">
                    We couldn&apos;t check the newest version just now. The button still takes you to the latest releases.
                  </p>
                )}
              </div>
            )}

            <h3 className="mt-12 text-xl font-extrabold tracking-tight text-[#141514]">
              {recommended ? "Other computers" : "All downloads"}
            </h3>
            <ul className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {(recommended ? others : DESKTOP_PLATFORMS).map((platform) => (
                <PlatformCard key={platform.id} platform={platform} href={hrefFor(platform.id)} sizeMb={sizeFor(platform.id)} />
              ))}
            </ul>

            <p className="mt-10 max-w-2xl text-sm leading-relaxed text-[#555655]">
              New builds reach the app by themselves: when an update is ready, Shikaly offers it between sales and never interrupts a customer.
              Need another way to install? See{" "}
              <a className="font-semibold text-[#EA580C] underline-offset-4 hover:underline" href={DESKTOP_RELEASES_URL}>
                all releases
              </a>
              .
            </p>
          </div>
        </section>
      </main>
    </PublicPageShell>
  );
}

interface IPlatformCardProps {
  platform: IDesktopPlatform;
  href: string;
  sizeMb: number | undefined;
}

function PlatformCard({ platform, href, sizeMb }: IPlatformCardProps) {
  const Icon = OS_ICONS[platform.os];
  return (
    <li className={cn("flex flex-col justify-between gap-5 rounded-[1.75rem] bg-white p-5 shadow-[0_1px_2px_rgb(29_30_27/0.04)] sm:p-6")}>
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#F3EDE4] text-[#EA580C]">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div>
          <p className="font-extrabold text-[#141514]">{platform.label}</p>
          <p className="text-sm text-[#555655]">{platform.detail}</p>
        </div>
      </div>
      <ButtonLink href={href} variant="outline" size="sm" className="w-fit">
        <Download aria-hidden="true" />
        <span>Download{sizeMb ? ` · ${sizeMb} MB` : ""}</span>
      </ButtonLink>
    </li>
  );
}
