"use client";

import { ArrowRight, CalendarDays, Download, Laptop, Monitor, Printer, RefreshCw, ScanBarcode, Smartphone, Terminal, WifiOff } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { ChapterHero } from "@/components/landing/home/chapter-hero";
import { LP_BUTTON_GOLD, LP_BUTTON_LIGHT } from "@/components/landing/home/button-styles";
import { PublicPageShell } from "@/components/layout";

import { MobileTeaser } from "./mobile-teaser";
import { TillShowcase } from "./till-showcase";
import { ButtonLink } from "@/components/ui/button";
import {
  DESKTOP_PLATFORMS,
  DESKTOP_RELEASES_PAGE,
  detectOs,
  recommendedPlatform,
  ROUTES,
  type IDesktopPlatform,
  type IDesktopRelease,
  type TDetectedOs,
  type TDesktopPlatform,
} from "@/lib";

const OS_ICONS = { windows: Monitor, mac: Laptop, linux: Terminal } as const;

const FEATURES = [
  { icon: WifiOff, title: "Sells without internet", body: "Power cuts and dropped connections don't stop a sale. Everything syncs when you're back online." },
  { icon: Printer, title: "Prints to your printer", body: "USB or network receipt printers, and the end-of-shift slip, straight from the till." },
  { icon: ScanBarcode, title: "Scan and go", body: "Plug in a barcode scanner and it works. No setup, no drivers to hunt for." },
  { icon: RefreshCw, title: "Updates itself", body: "New versions arrive between sales and never interrupt a customer." },
] as const;

const STEPS = [
  { title: "Download", body: "Pick the file for your computer above." },
  { title: "Install", body: "Open it and follow the prompts. It takes about a minute." },
  { title: "Sign in", body: "Use your Shikaly account, then set this computer up as a till." },
] as const;

interface INavigatorWithHints extends Navigator {
  userAgentData?: { getHighEntropyValues: (hints: string[]) => Promise<{ architecture?: string }> };
}

export interface DownloadPageViewProps {
  release: IDesktopRelease | null;
}

function formatDate(iso: string | null): string {
  return iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";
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
  const availablePlatforms = DESKTOP_PLATFORMS.filter((platform) => Boolean(release?.assets[platform.id]));
  const recommended = DESKTOP_PLATFORMS.find((platform) => platform.id === recommendedId) ?? null;
  const recommendedIsAvailable = Boolean(recommended && availablePlatforms.some((platform) => platform.id === recommended.id));
  const others = availablePlatforms.filter((platform) => platform.id !== recommendedId);
  const hrefFor = (id: TDesktopPlatform) => release?.assets[id]?.url ?? DESKTOP_RELEASES_PAGE;
  const sizeFor = (id: TDesktopPlatform) => release?.assets[id]?.sizeMb;
  const RecommendedIcon = recommended ? OS_ICONS[recommended.os] : Download;

  return (
    <PublicPageShell>
      <main>
        <ChapterHero
          tone="ember"
          scene="download"
          title="Run your shop offline"
          intro="The Shikaly desktop app keeps selling when the internet is down, prints receipts to your printer, and works with a barcode scanner out of the box."
        >
          {os === "mobile" && (
            <div className="max-w-xl rounded-[1.25rem] bg-(--lp-black) p-5 text-(--lp-black-ink)">
              <div className="flex items-center gap-3">
                <span className="flex size-12 items-center justify-center rounded-full bg-(--lp-green) text-(--lp-green-ink)">
                  <Smartphone className="size-6" aria-hidden="true" />
                </span>
                <span className="rounded-full bg-(--lp-ember) px-3 py-1 text-sm font-medium text-(--lp-ember-ink)">Coming soon</span>
              </div>
              <p className="mt-4 text-xl font-semibold">The mobile app is coming soon</p>
              <p className="mt-1 opacity-80">Until it lands, open Shikaly in your browser and add it to your home screen. It works like an app.</p>
              <ButtonLink href={ROUTES.SIGN_IN} variant="default" className={`${LP_BUTTON_LIGHT} mt-4`}>
                Open Shikaly
              </ButtonLink>
            </div>
          )}
          <div className={`max-w-xl rounded-[1.25rem] bg-(--lp-bg) p-5 text-(--lp-ink) sm:p-6 ${os === "mobile" ? "mt-3" : ""}`}>
              <div className="flex items-center gap-4">
                <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-(--lp-green) text-(--lp-green-ink)">
                  <RecommendedIcon className="size-7" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xl font-semibold">{recommended ? recommended.label : os === "mobile" ? "Get the desktop app" : "Pick a download below"}</p>
                  <p className="text-(--lp-muted)">
                    {recommended
                      ? recommendedIsAvailable
                        ? recommended.detail
                        : "This platform is not available yet. Choose an available download below."
                      : os === "mobile" ? "Open this page on your computer, or pick a file below to send to it." : "We couldn't tell which computer you're on."}
                  </p>
                </div>
              </div>
              {recommended && recommendedIsAvailable && (
                <ButtonLink href={hrefFor(recommended.id)} variant="default" className={`${LP_BUTTON_GOLD} mt-5 w-full sm:w-auto`}>
                  <Download aria-hidden="true" />
                  <span>Download for {recommended.label.split(" (")[0]}{sizeFor(recommended.id) ? ` · ${sizeFor(recommended.id)} MB` : ""}</span>
                </ButtonLink>
              )}
              {recommended && !recommendedIsAvailable && (
                <span className="mt-5 inline-flex min-h-11 items-center rounded-full bg-(--lp-surface) px-4 text-(--lp-muted)">
                  Not available yet
                </span>
              )}
              <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[16px] text-(--lp-muted)">
                {release?.version && <span>Version {release.version}</span>}
                {release?.isPrerelease && (
                  <span className="rounded-full bg-(--lp-ember) px-2.5 py-0.5 text-sm font-medium text-(--lp-ember-ink)">Pre-release</span>
                )}
                {release?.publishedAt && (
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="size-4" aria-hidden="true" />
                    {formatDate(release.publishedAt)}
                  </span>
                )}
                <Link className="inline-flex min-h-11 items-center gap-1 font-medium text-(--lp-ink) underline decoration-2 underline-offset-4" href={DESKTOP_RELEASES_PAGE}>
                  What&apos;s new <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </p>
              {!release && <p className="mt-2 text-[16px] text-(--lp-muted)">We couldn&apos;t check the newest version just now. The button opens the releases page.</p>}
            </div>
        </ChapterHero>

        <TillShowcase />

        <section className="p-2 pt-0">
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map(({ icon: Icon, title, body }, i) => (
              <li
                key={title}
                data-reveal={String(i)}
                className={`flex min-h-64 flex-col justify-between gap-8 rounded-[1.25rem] p-6 ${["bg-(--lp-green) text-(--lp-green-ink)", "bg-(--lp-mint) text-(--lp-mint-ink)", "bg-(--lp-ember) text-(--lp-ember-ink)", "bg-(--lp-surface) text-(--lp-ink)"][i % 4]}`}
              >
                <Icon className="size-9" aria-hidden="true" />
                <div>
                  <p className="text-xl font-semibold">{title}</p>
                  <p className="mt-2 text-[18px]">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="p-2 pt-0">
          <div data-reveal="0" className="rounded-[1.25rem] bg-(--lp-surface) p-6 lg:p-10">
            <h2 className="lp-head">{recommended ? "Other computers" : "All downloads"}</h2>
            <p className="mt-3 text-[18px] text-(--lp-muted)">Setting up another till? Pick the file for that computer.</p>
            <ul className="mt-8 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {(recommended ? others : availablePlatforms).map((platform) => (
                <PlatformCard
                  key={platform.id}
                  platform={platform}
                  href={hrefFor(platform.id)}
                  sizeMb={sizeFor(platform.id)}
                  isPrerelease={release?.isPrerelease === true}
                />
              ))}
            </ul>
          </div>
        </section>

        <section className="p-2 pt-0">
          <div className="grid gap-2 lg:grid-cols-12">
            <div data-reveal="0" className="flex flex-col justify-between gap-8 rounded-[1.25rem] bg-(--lp-ember) p-6 text-(--lp-ember-ink) lg:col-span-4 lg:p-10">
              <h2 className="lp-head">Up and running in three steps</h2>
              <p className="text-[18px]">Works on Windows 10 and 11, macOS 11 and newer, and most Linux desktops.</p>
            </div>
            <ol className="grid gap-2 md:grid-cols-3 lg:col-span-8">
              {STEPS.map((step, index) => (
                <li
                  key={step.title}
                  data-reveal={String(index + 1)}
                  className={`flex min-h-56 flex-col justify-end rounded-[1.25rem] p-6 ${["bg-(--lp-black) text-(--lp-black-ink)", "bg-(--lp-green) text-(--lp-green-ink)", "bg-(--lp-mint) text-(--lp-mint-ink)"][index % 3]}`}
                >
                  <p className="text-2xl font-semibold">{step.title}</p>
                  <p className="mt-2 text-[18px]">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <MobileTeaser />
      </main>
    </PublicPageShell>
  );
}

interface IPlatformCardProps {
  platform: IDesktopPlatform;
  href: string;
  sizeMb: number | undefined;
  isPrerelease: boolean;
}

function PlatformCard({ platform, href, sizeMb, isPrerelease }: IPlatformCardProps) {
  const Icon = OS_ICONS[platform.os];
  return (
    <li className="flex flex-col justify-between gap-5 rounded-[1.25rem] bg-(--lp-bg) p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <Icon className="mt-0.5 size-7 shrink-0" aria-hidden="true" />
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-lg font-semibold">{platform.label}</p>
            {isPrerelease && <span className="rounded-full bg-(--lp-ember) px-2 py-0.5 text-sm font-medium text-(--lp-ember-ink)">Pre-release</span>}
          </div>
          <p className="text-[16px] text-(--lp-muted)">{platform.detail}</p>
        </div>
      </div>
      <ButtonLink href={href} variant="default" className={`${LP_BUTTON_GOLD} w-fit`}>
        <Download aria-hidden="true" />
        <span>Download{sizeMb ? ` · ${sizeMb} MB` : ""}</span>
      </ButtonLink>
    </li>
  );
}
