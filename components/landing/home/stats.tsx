"use client";

import { motion } from "framer-motion";
import { ArrowRight, Landmark, Smartphone, Store } from "lucide-react";

import { formatMoney } from "@/lib/money";

const PAYMENTS = [
  { who: "MoMo · Ama M.", time: "10:42", minor: 12850 },
  { who: "Card · Kojo A.", time: "10:57", minor: 4500 },
  { who: "MoMo · Efua B.", time: "11:08", minor: 7800 },
  { who: "MoMo · Yaw S.", time: "11:31", minor: 3850 },
];

const TOTAL = PAYMENTS.reduce((sum, p) => sum + p.minor, 0);

const FLOW = [
  { icon: Smartphone, label: "Customer pays by MoMo or card" },
  { icon: Landmark, label: "Paystack settles the payment" },
  { icon: Store, label: "It lands in your own account" },
];

export function Stats() {
  return (
    <section className="lp-chapter grid min-h-[90svh] gap-2 bg-(--lp-ember) p-2 text-(--lp-ember-ink) lg:grid-cols-12">
      <div className="flex flex-col justify-between rounded-[1.25rem] p-5 lg:col-span-7 lg:p-10">
        <h2
          data-reveal="0"
          className="max-w-[18ch] text-[1.75rem] font-semibold leading-tight tracking-tight lg:text-[2.5rem]"
        >
          What Shikaly holds for you
        </h2>
        <div className="mt-12 lg:mt-0">
          <p
            data-reveal="1"
            className="lp-display flex items-start text-[46vw] leading-[0.8] lg:text-[clamp(11rem,26vw,27rem)]"
          >
            <span>0</span>
            <span className="mt-[0.1em] ml-[0.04em] text-[0.3em] leading-none">
              GH₵
            </span>
          </p>
          <p data-reveal="2" className="mt-8 max-w-[34ch] text-[18px]">
            Card and MoMo payments settle straight to your own Paystack
            account. Shikaly never holds your takings, so there is nothing of
            yours to wait for.
          </p>
        </div>
      </div>
      <div className="grid gap-2 lg:col-span-5 lg:grid-rows-[1fr_auto]">
        <div
          data-reveal="3"
          data-ui
          className="flex flex-col rounded-[1.25rem] bg-(--lp-black) p-6 text-(--lp-black-ink) lg:p-8"
        >
          <p className="text-[24px] font-semibold">Settling to your account</p>
          <ul className="mt-6 space-y-4">
            {PAYMENTS.map((p, i) => (
              <motion.li
                key={p.who}
                className="flex items-baseline justify-between gap-4 text-[18px]"
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.8 }}
                transition={{ duration: 0.3, delay: 0.5 + i * 0.26, ease: [0.23, 1, 0.32, 1] }}
              >
                <span>
                  {p.who}
                  <span className="ml-2 text-[15px] opacity-90">{p.time}</span>
                </span>
                <span className="tabular-nums">{formatMoney(p.minor, "GHS")}</span>
              </motion.li>
            ))}
          </ul>
          <div className="mt-auto pt-8">
            <div className="flex items-end justify-between gap-4 rounded-[0.75rem] bg-(--lp-green) p-5 text-(--lp-green-ink)">
              <span className="text-[15px]">Paid to you today</span>
              <span className="text-4xl font-semibold tabular-nums">
                {formatMoney(TOTAL, "GHS")}
              </span>
            </div>
            <p className="mt-3 text-[15px] opacity-90">
              Held by Shikaly: GH₵0.00
            </p>
          </div>
        </div>
        <ul
          data-reveal="4"
          className="lp-loop grid gap-4 rounded-[1.25rem] bg-(--lp-bg) p-6 text-(--lp-ink)"
        >
          {FLOW.map((step) => (
            <li key={step.label} className="flex items-center gap-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-(--lp-ember) text-(--lp-ember-ink)">
                <step.icon className="size-6" aria-hidden="true" />
              </span>
              <p className="flex-1 text-[18px] leading-snug">{step.label}</p>
              <ArrowRight
                className="lp-nudge size-6 shrink-0 text-(--lp-muted)"
                aria-hidden="true"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
