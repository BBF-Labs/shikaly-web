import Link from "next/link";

import { ButtonLink } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";

import { LP_BUTTON_DARK } from "./button-styles";
import { Cowrie } from "./cowrie";
import { TillDemo } from "./till-demo";

const CHAPTERS = [
  { label: "Shops", href: "#industries", tone: "bg-(--lp-raise) text-(--lp-ink)" },
  { label: "Features", href: "#features", tone: "bg-(--lp-black) text-(--lp-black-ink)" },
  { label: "Pricing", href: "#pricing", tone: "bg-(--lp-green) text-(--lp-green-ink)" },
  { label: "Contact", href: "#contact", tone: "bg-(--lp-mint) text-(--lp-mint-ink)" },
  { label: "Download", href: ROUTES.DOWNLOAD, tone: "bg-(--lp-surface) text-(--lp-ink)" },
];

export function Hero() {
  return (
    <section className="grid gap-2 p-2 pt-0 lg:min-h-[calc(100svh-5.5rem)] lg:grid-cols-12">
      <div className="relative overflow-hidden rounded-[1.25rem] bg-(--lp-ember) text-(--lp-ember-ink) lg:col-span-10">
        <Cowrie
          fill="var(--lp-mint)"
          slit="var(--lp-ember)"
          className="pointer-events-none absolute -right-24 -bottom-16 h-[26rem] w-auto rotate-[14deg] lg:-top-[6%] lg:bottom-auto lg:-right-[12%] lg:h-[112%]"
        />
        <div className="relative grid min-h-[calc(100svh-5.5rem)] items-center gap-10 px-5 py-14 lg:grid-cols-[1.1fr_1fr] lg:px-12 lg:py-0">
          <div>
            <h1 data-reveal="0" className="lp-display text-[clamp(3rem,7.4vw,8.25rem)]">
              Sell with
              <br />
              no internet.
            </h1>
            <p data-reveal="1" className="lp-lead mt-8 max-w-[34ch]">
              Shikaly is the till for Ghanaian shops. It rings up sales
              offline, takes MoMo and cards, and counts your stock.
            </p>
            <div data-reveal="2" className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <ButtonLink
                href={ROUTES.SIGN_UP}
                variant="default"
                className={LP_BUTTON_DARK}
              >
                Start free
              </ButtonLink>
              <a
                href="#contact"
                className="inline-flex min-h-11 items-center text-[18px] font-medium underline decoration-2 underline-offset-8 transition-opacity duration-150 hover:opacity-70"
              >
                Book a demo
              </a>
            </div>
          </div>
          <div data-reveal="3" className="flex justify-center lg:justify-end">
            <TillDemo />
          </div>
        </div>
      </div>
      <nav
        aria-label="On this page"
        data-reveal="4"
        className="grid gap-2 lg:col-span-2 lg:grid-rows-5"
      >
        {CHAPTERS.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className={`lp-btn flex h-[52px] items-start rounded-[1.25rem] p-5 text-base font-medium hover:brightness-110 lg:h-auto ${c.tone}`}
          >
            {c.label}
          </Link>
        ))}
      </nav>
    </section>
  );
}
