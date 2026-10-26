"use client";

import { motion } from "framer-motion";
import { Package, ScanLine, Store, UserPlus } from "lucide-react";

import { ButtonLink } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";

import { LP_BUTTON_DARK } from "./button-styles";

const STEPS = [
  { icon: UserPlus, title: "Make a free account", tone: "bg-(--lp-black) text-(--lp-black-ink)" },
  { icon: Store, title: "Add your shop", tone: "bg-(--lp-green) text-(--lp-green-ink)" },
  { icon: Package, title: "Add your products", tone: "bg-(--lp-mint) text-(--lp-mint-ink)" },
  { icon: ScanLine, title: "Ring up a sale", tone: "bg-(--lp-bg) text-(--lp-ink)" },
];

export function Cta() {
  return (
    <section className="lp-chapter flex min-h-[90svh] flex-col justify-between gap-12 bg-(--lp-ember) p-5 text-(--lp-ember-ink) lg:p-10">
      <h2
        data-reveal="0"
        className="text-[18vw] leading-[0.85] font-semibold tracking-[-0.045em] lg:text-[clamp(8rem,17vw,17rem)]"
      >
        Open your
        <br />
        till.
      </h2>
      <div className="grid gap-2 lg:grid-cols-12">
        <div className="grid grid-cols-2 gap-2 lg:col-span-7">
          {STEPS.map((step, i) => (
            <motion.div
              key={step.title}
              className={`flex min-h-36 flex-col justify-between rounded-[1.25rem] p-5 ${step.tone}`}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.4, delay: i * 0.08, ease: [0.23, 1, 0.32, 1] }}
            >
              <step.icon className="size-9" aria-hidden="true" />
              <p className="text-[18px] font-medium">{step.title}</p>
            </motion.div>
          ))}
        </div>
        <div
          data-reveal="2"
          className="flex flex-col justify-between gap-8 rounded-[1.25rem] bg-(--lp-bg) p-6 text-(--lp-ink) lg:col-span-5 lg:p-8"
        >
          <div>
            <h3 className="text-[clamp(1.75rem,2.6vw,2.5rem)] leading-none font-semibold tracking-[-0.03em]">
              Ready when you are
            </h3>
            <p className="mt-4 max-w-[34ch] text-[18px] text-(--lp-muted)">
              Start free, set up your shop in a few steps, and sell offline
              from day one.
            </p>
          </div>
          <div className="grid gap-3">
            <ButtonLink
              href={ROUTES.SIGN_UP}
              variant="default"
              className={`${LP_BUTTON_DARK} w-full`}
            >
              Start free
            </ButtonLink>
            <a
              href="#contact"
              className="inline-flex min-h-11 items-center justify-center text-[18px] font-medium underline decoration-2 underline-offset-6"
            >
              Or book a demo
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
