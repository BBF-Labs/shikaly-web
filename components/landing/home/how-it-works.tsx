"use client";

import { motion } from "framer-motion";

import { formatMoney } from "@/lib/money";

interface Field {
  tone: string;
  ink: string;
  clause: string;
}

const FIELDS: Field[] = [
  { tone: "var(--lp-bg)", ink: "var(--lp-ink)", clause: "First you ring it up." },
  { tone: "var(--lp-green)", ink: "var(--lp-green-ink)", clause: "Then the customer pays." },
  { tone: "var(--lp-ember)", ink: "var(--lp-ember-ink)", clause: "Then the receipt goes out." },
  { tone: "var(--lp-mint)", ink: "var(--lp-mint-ink)", clause: "Then it syncs when the net is back." },
];

const LINES = [
  { label: "Paracetamol 500mg × 2", minor: 1200 },
  { label: "Vitamin C × 1", minor: 3850 },
  { label: "Amoxicillin 500mg × 1", minor: 7800 },
];

const TOTAL = LINES.reduce((sum, l) => sum + l.minor, 0);
const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const STAGE_GAP = 0.35;

function pop(delay: number) {
  return {
    initial: { opacity: 0, scale: 0.9 },
    whileInView: { opacity: 1, scale: 1 },
    viewport: { once: true, amount: 0.4 },
    transition: { duration: 0.32, delay, ease: EASE_OUT },
  } as const;
}

function Check({ done, label, delay }: { done: boolean; label: string; delay: number }) {
  return (
    <li className="flex items-center gap-2.5 text-[15px]">
      <span className="relative flex size-5 items-center justify-center rounded-full border-2 border-current">
        {done && (
          <motion.span
            className="size-full rounded-full bg-current"
            {...pop(delay)}
          />
        )}
      </span>
      <span>{label}</span>
    </li>
  );
}

function OrderCard({ stage }: { stage: number }) {
  const status = ["New", "With Ama", "Paid", "Closed"][stage];
  const base = stage * STAGE_GAP;
  return (
    <div
      data-ui
      className="lp-lift w-full max-w-[260px] rounded-[1.25rem] bg-(--lp-black) p-4 text-(--lp-black-ink)"
    >
      <div className="flex items-baseline justify-between">
        <p className="text-[18px] font-semibold">Sale #SH-0481</p>
        <motion.span
          className="px-2 py-0.5 text-[15px] font-semibold"
          style={{
            background: stage === 3 ? "var(--lp-ember)" : "var(--lp-ink)",
            color: stage === 3 ? "var(--lp-ember-ink)" : "var(--lp-bg)",
          }}
          {...(stage === 0 ? {} : pop(base))}
        >
          {status}
        </motion.span>
      </div>
      <ul className="mt-3 space-y-1.5 text-[15px]">
        {LINES.map((l) => (
          <li key={l.label} className="flex justify-between gap-3">
            <span>{l.label}</span>
            <span className="tabular-nums">{formatMoney(l.minor, "GHS")}</span>
          </li>
        ))}
      </ul>
      {stage >= 1 && (
        <div className="mt-3 text-[15px] opacity-80">
          {stage === 1 ? "Cashier: Ama M. · MoMo" : "Paid with MoMo · Ama M."}
        </div>
      )}
      {stage >= 2 && (
        <ul className="mt-3 space-y-1.5 text-(--lp-black-ink)">
          <Check done label="Payment received" delay={base + 0.15} />
          <Check done={stage === 3} label="Receipt sent" delay={base + 0.35} />
          <Check done={stage === 3} label="Synced to the cloud" delay={base + 0.55} />
        </ul>
      )}
      <p className="-mx-4 mt-4 -mb-4 flex justify-between rounded-b-[1.25rem] bg-(--lp-raise) px-4 py-3 text-[18px] font-semibold tabular-nums">
        <span>{stage === 3 ? "Final" : "Total"}</span>
        <motion.span
                    {...(stage === 3 ? pop(base + 0.75) : {})}
        >
          {formatMoney(TOTAL, "GHS")}
        </motion.span>
      </p>
    </div>
  );
}

export function HowItWorks() {
  return (
    <section aria-labelledby="how-heading" className="grid md:grid-cols-2 lg:grid-cols-4">
      {FIELDS.map((field, i) => (
        <div
          key={field.clause}
          className="relative flex min-h-[56svh] flex-col p-5 lg:min-h-[78svh] lg:p-6"
          style={{ background: field.tone, color: field.ink }}
        >
          {i === 0 && (
            <h2 id="how-heading" className="lp-head text-[2rem] lg:text-[clamp(2rem,3vw,3rem)]">
              How a sale goes
            </h2>
          )}
          <div data-reveal={String(i)} className={i === 0 ? "mt-8" : "mt-8 lg:mt-[5.5rem]"}>
            <OrderCard stage={i} />
          </div>
          <p data-reveal={String(i)} className="mt-auto max-w-[14ch] pt-10 text-[clamp(1.5rem,2vw,2rem)] font-medium leading-tight">
            {field.clause}
          </p>
        </div>
      ))}
    </section>
  );
}
