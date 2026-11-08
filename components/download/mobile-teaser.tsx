"use client";

import { motion } from "framer-motion";
import { Globe, HousePlus, Share } from "lucide-react";

import { LP_BUTTON_LIGHT } from "@/components/landing/home/button-styles";
import { ButtonLink } from "@/components/ui/button";
import { ROUTES } from "@/lib";
import { formatMoney } from "@/lib/money";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

const STEPS = [
  { icon: Globe, text: "Open Shikaly in your phone's browser" },
  { icon: Share, text: "Tap Share, or the browser menu" },
  { icon: HousePlus, text: "Choose Add to Home Screen" },
];

const ITEMS = [
  { label: "Paracetamol × 2", minor: 1200 },
  { label: "Vitamin C × 1", minor: 3850 },
  { label: "Zinc × 3", minor: 4500 },
];

export function MobileTeaser() {
  return (
    <section className="grid gap-2 p-2 pt-0 lg:grid-cols-12">
      <div
        data-reveal="0"
        className="relative flex min-h-[34rem] flex-col justify-between gap-10 overflow-hidden rounded-[1.25rem] bg-(--lp-mint) p-6 text-(--lp-mint-ink) lg:col-span-7 lg:p-12"
      >
        <span className="w-fit rounded-full bg-(--lp-black) px-4 py-1.5 text-[15px] font-medium text-(--lp-black-ink)">
          Coming soon
        </span>
        <div>
          <h2 className="lp-display text-[clamp(2.75rem,6vw,6.5rem)]">
            Your shop
            <br />
            in your pocket.
          </h2>
          <p className="lp-lead mt-6 max-w-[38ch]">
            Shikaly for iPhone and Android is on the way. Until then the web app
            works like an app on your phone.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href={ROUTES.SIGN_IN} variant="default" className={LP_BUTTON_LIGHT}>
              Use the web app today
            </ButtonLink>
          </div>
        </div>
      </div>

      <div className="grid gap-2 lg:col-span-5">
        <div
          data-reveal="1"
          className="relative flex min-h-[22rem] items-center justify-center overflow-hidden rounded-[1.25rem] bg-(--lp-ember) p-6 text-(--lp-ember-ink)"
        >
          <motion.div
            data-ui
            className="w-[15rem] rounded-[2rem] bg-(--lp-black) p-3 text-(--lp-black-ink)"
            initial={{ y: 40, rotate: 4, opacity: 0 }}
            whileInView={{ y: 0, rotate: -4, opacity: 1 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.5, ease: EASE_OUT }}
          >
            <div className="rounded-[1.5rem] bg-(--lp-bg) p-4 text-(--lp-ink)">
              <p className="text-[18px] font-semibold">Till 1 · Osu</p>
              <ul className="mt-3 space-y-2 text-[15px]">
                {ITEMS.map((item, i) => (
                  <motion.li
                    key={item.label}
                    className="flex justify-between gap-2"
                    initial={{ opacity: 0, x: -8 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.3, delay: 0.5 + i * 0.18, ease: EASE_OUT }}
                  >
                    <span>{item.label}</span>
                    <span className="tabular-nums">{formatMoney(item.minor, "GHS")}</span>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-4 flex justify-between rounded-[0.75rem] bg-(--lp-ember) p-3 text-(--lp-ember-ink)">
                <span className="text-[15px]">Total</span>
                <span className="font-semibold tabular-nums">{formatMoney(9550, "GHS")}</span>
              </div>
              <div className="mt-3 rounded-full bg-(--lp-mint) py-2.5 text-center text-[15px] font-medium text-(--lp-mint-ink)">
                Take payment
              </div>
            </div>
          </motion.div>
        </div>
        <ol data-reveal="2" className="grid gap-2 rounded-[1.25rem] bg-(--lp-black) p-5 text-(--lp-black-ink)">
          {STEPS.map((step) => (
            <li key={step.text} className="flex items-center gap-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-(--lp-green) text-(--lp-green-ink)">
                <step.icon className="size-5" aria-hidden="true" />
              </span>
              <span className="text-[18px]">{step.text}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
