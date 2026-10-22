"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CalendarDays, Download, Laptop, Monitor, Printer, RefreshCw, ScanBarcode, Smartphone, Terminal, WifiOff } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import { PublicPageShell } from "@/components/layout";
import { ButtonLink } from "@/components/ui/button";
import {
  DESKTOP_PLATFORMS,
  DESKTOP_RELEASES_PAGE,
  detectOs,
  EASINGS,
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
  const reduceMotion = useReducedMotion();
  const fadeUp = {
    initial: { opacity: 0, y: reduceMotion ? 0 : 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.45, ease: EASINGS.easeOut },
  };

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
        <section className="relative overflow-hidden bg-[#FAF7F2] pt-16 sm:pt-24">
          <div aria-hidden="true" className="pointer-events-none absolute -top-32 right-0 size-[34rem] rounded-full bg-[#EA580C]/10 blur-3xl" />
          <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12 lg:gap-8 lg:px-12">
            <motion.div {...fadeUp} className="lg:col-span-6">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-[13px] font-bold text-[#141514] ring-1 ring-[#E5DFD3]">
                <span className="size-2.5 animate-pulse rounded-full bg-[#0F5132]" />
                <span>Desktop app · Works offline</span>
              </div>
              <h1 className="text-balance text-[40px] font-extrabold leading-[1.02] tracking-tight text-[#141514] sm:text-6xl lg:text-7xl">
                Run your shop from{" "}
                <span className="inline-block -rotate-1 rounded-full bg-[#EA580C] px-5 py-0.5 text-white">your computer.</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#555655] sm:text-lg">
                The Shikaly desktop app keeps selling when the internet is down, prints receipts to your printer, and works with a barcode scanner out of the box.
              </p>

              {os === "mobile" ? (
                <div className="mt-8 rounded-[1.75rem] bg-white p-6 shadow-[0_1px_2px_rgb(29_30_27/0.04)]">
                  <div className="flex items-center gap-3">
                    <span className="flex size-12 items-center justify-center rounded-2xl bg-[#FDEBDD] text-[#EA580C]">
                      <Smartphone className="size-6" aria-hidden="true" />
                    </span>
                    <span className="rounded-full bg-[#0F5132] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-white">Coming soon</span>
                  </div>
                  <p className="mt-4 text-lg font-extrabold text-[#141514]">The Shikaly mobile app is coming soon</p>
                  <p className="mt-1 text-[#555655]">The desktop app is for computers. Until the mobile app lands, open Shikaly in your browser and add it to your home screen. It works like an app.</p>
                  <ButtonLink href={ROUTES.SIGN_IN} variant="forest" size="lg" className="mt-4">
                    Open Shikaly
                  </ButtonLink>
                </div>
              ) : (
                <div className="mt-8 rounded-[1.75rem] bg-white p-5 shadow-[0_8px_30px_rgb(29_30_27/0.07)] sm:p-6">
                  <div className="flex items-center gap-4">
                    <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-[#FDEBDD] text-[#EA580C]">
                      <RecommendedIcon className="size-7" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold uppercase tracking-wider text-[#0F5132]">{recommended ? "Recommended for you" : "Choose your computer"}</p>
                      <p className="text-xl font-extrabold tracking-tight text-[#141514]">{recommended ? recommended.label : "Pick a download below"}</p>
                      <p className="text-sm text-[#555655]">
                        {recommended
                          ? recommendedIsAvailable
                            ? recommended.detail
                            : "This platform is not available yet. Choose an available download below."
                          : "We couldn't tell which computer you're on."}
                      </p>
                    </div>
                  </div>
                  {recommended && recommendedIsAvailable && (
                    <ButtonLink href={hrefFor(recommended.id)} variant="forest" size="lg" className="mt-5 w-full sm:w-auto">
                      <Download aria-hidden="true" />
                      <span>Download for {recommended.label.split(" (")[0]}{sizeFor(recommended.id) ? ` · ${sizeFor(recommended.id)} MB` : ""}</span>
                    </ButtonLink>
                  )}
                  {recommended && !recommendedIsAvailable && (
                    <span className="mt-5 inline-flex rounded-xl bg-[#F3EDE4] px-4 py-2.5 text-sm font-extrabold text-[#77766F]">
                      Not available yet
                    </span>
                  )}
                  <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#555655]">
                    {release?.version && <span>Version {release.version}</span>}
                    {release?.isPrerelease && (
                      <span className="rounded-full bg-[#EA580C]/10 px-2.5 py-0.5 text-xs font-bold text-[#C2410C]">Pre-release</span>
                    )}
                    {release?.publishedAt && (
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="size-4" aria-hidden="true" />
                        {formatDate(release.publishedAt)}
                      </span>
                    )}
                    <Link className="inline-flex items-center gap-1 font-semibold text-[#EA580C] hover:underline" href={DESKTOP_RELEASES_PAGE}>
                      What&apos;s new <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  </p>
                  {!release && <p className="mt-2 text-sm text-[#555655]">We couldn&apos;t check the newest version just now. The button opens the releases page.</p>}
                </div>
              )}
            </motion.div>

            <motion.div {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.1 }} className="lg:col-span-6">
              <div className="relative mx-auto max-w-2xl">
                <div aria-hidden="true" className="absolute inset-x-6 -bottom-4 h-10 rounded-full bg-[#141514]/10 blur-2xl" />
                <Image
                  src="/Modern POS Retail Checkout Mockup.png"
                  alt="The Shikaly till showing a sale in progress"
                  width={1200}
                  height={800}
                  priority
                  className="relative h-auto w-full rounded-[1.75rem] shadow-[0_24px_60px_rgb(29_30_27/0.18)]"
                />
              </div>
            </motion.div>
          </div>
        </section>

        <section className="bg-[#FAF7F2] py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-6 lg:px-12">
            <h2 className="text-3xl font-extrabold tracking-tight text-[#141514] sm:text-4xl">Built for the counter</h2>
            <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map(({ icon: Icon, title, body }) => (
                <li key={title} className="rounded-[1.75rem] bg-white p-6 shadow-[0_1px_2px_rgb(29_30_27/0.04)]">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-[#F3EDE4] text-[#EA580C]">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <p className="mt-4 text-lg font-extrabold text-[#141514]">{title}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#555655]">{body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="bg-white py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-6 lg:px-12">
            <h2 className="text-3xl font-extrabold tracking-tight text-[#141514] sm:text-4xl">{recommended ? "Other computers" : "All downloads"}</h2>
            <p className="mt-2 text-[#555655]">Setting up another till? Pick the file for that computer.</p>
            <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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

        <section className="bg-[#FAF7F2] py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-6 lg:px-12">
            <h2 className="text-3xl font-extrabold tracking-tight text-[#141514] sm:text-4xl">Up and running in three steps</h2>
            <ol className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
              {STEPS.map((step, index) => (
                <li key={step.title} className="flex gap-4 rounded-[1.75rem] bg-white p-6 shadow-[0_1px_2px_rgb(29_30_27/0.04)]">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#0F5132] text-base font-extrabold text-white">{index + 1}</span>
                  <div>
                    <p className="text-lg font-extrabold text-[#141514]">{step.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-[#555655]">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-8 text-sm text-[#555655]">Works on Windows 10 and 11, macOS 11 and newer, and most Linux desktops.</p>
          </div>
        </section>

        <section className="bg-white pb-16 sm:pb-24">
          <div className="mx-auto max-w-7xl px-6 lg:px-12">
            <div className="flex flex-col items-start gap-5 rounded-[1.75rem] bg-[#0F5132] p-8 text-white sm:flex-row sm:items-center sm:justify-between sm:p-10">
              <div className="flex items-center gap-4">
                <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-white/15">
                  <Smartphone className="size-7" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-white/70">Coming soon</p>
                  <p className="text-2xl font-extrabold tracking-tight">Shikaly for iPhone and Android</p>
                  <p className="mt-1 text-white/80">Sell and check your shop from your pocket. We&apos;re building it now.</p>
                </div>
              </div>
              <ButtonLink href={ROUTES.SIGN_IN} variant="outline" size="lg" className="shrink-0 bg-white text-[#0F5132]">
                Use the web app today
              </ButtonLink>
            </div>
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
  isPrerelease: boolean;
}

function PlatformCard({ platform, href, sizeMb, isPrerelease }: IPlatformCardProps) {
  const Icon = OS_ICONS[platform.os];
  return (
    <li className="flex flex-col justify-between gap-5 rounded-[1.75rem] bg-[#FAF7F2] p-5 transition-transform hover:-translate-y-0.5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#EA580C]">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-extrabold text-[#141514]">{platform.label}</p>
            {isPrerelease && <span className="rounded-full bg-[#EA580C]/10 px-2 py-0.5 text-[11px] font-bold text-[#C2410C]">Pre-release</span>}
          </div>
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
