"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

import { formatMoney } from "@/lib/money";

interface TileProps {
  className: string;
  tone: string;
  name: string;
  line: string;
  children: ReactNode;
}

function Tile({ className, tone, name, line, children }: TileProps) {
  return (
    <div
      data-reveal={String(name.length % 4)}
      className={`relative overflow-hidden rounded-[1.25rem] ${tone} ${className}`}
    >
      <div data-ui aria-hidden="true" className="absolute inset-0">
        {children}
      </div>
      <div className="absolute bottom-5 left-5 right-5">
        <p className="text-[18px] font-medium leading-tight">{name}</p>
        <p className="mt-1 text-[15px] leading-snug opacity-100">{line}</p>
      </div>
    </div>
  );
}

const RED_TILE = "bg-(--lp-mint) text-(--lp-mint-ink)";
const LIGHT = "bg-(--lp-bg) text-(--lp-ink)";
const GOLD = "bg-(--lp-ember) text-(--lp-ember-ink)";
const GREEN = "bg-(--lp-green) text-(--lp-green-ink)";
const SURFACE = "bg-(--lp-surface) text-(--lp-ink)";
const MID = "bg-(--lp-raise) text-(--lp-ink)";

const DISCS = [
  { initials: "AM", tone: "bg-(--lp-black) text-(--lp-black-ink)" },
  { initials: "KO", tone: "bg-(--lp-mint) text-(--lp-mint-ink)" },
  { initials: "EB", tone: "bg-(--lp-ember) text-(--lp-ember-ink)" },
];

export function Features() {
  return (
    <section
      id="features"
      className="scroll-mt-20 bg-(--lp-black) p-2.5"
    >
      <div className="grid grid-flow-dense grid-cols-2 auto-rows-[28vw] gap-1.5 lg:auto-rows-[104px] lg:grid-cols-12 lg:gap-2">
        <div className="col-span-2 row-span-1 flex items-start p-5 text-(--lp-black-ink) lg:col-span-6 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:p-6">
          <h2 className="lp-head text-[9vw] lg:text-[clamp(2.25rem,4vw,3.75rem)]">
            Built for the counter
          </h2>
        </div>

        <Tile
          className="col-span-2 row-span-3 lg:col-span-6 lg:col-start-7 lg:row-span-4 lg:row-start-1"
          tone={RED_TILE}
          name="Works offline"
          line="Sales save on the till and sync when the net returns."
        >
          <div
            className="absolute -top-[6%] -right-[14%] flex h-[0.62em] w-[1.5em] items-center bg-(--lp-ember) p-[0.06em] text-[clamp(8rem,22vw,20rem)] lg:text-[17rem]"
            style={{ borderRadius: "999px" }}
          >
            <motion.span
              className="size-[0.5em] rounded-full bg-(--lp-black)"
              initial={{ x: "0.9em" }}
              whileInView={{ x: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 0.4, delay: 0.5, ease: [0.77, 0, 0.175, 1] }}
            />
          </div>
        </Tile>

        <Tile
          className="col-span-1 row-span-2 lg:col-span-3 lg:col-start-1 lg:row-span-4 lg:row-start-3"
          tone={GOLD}
          name="Expiry alerts"
          line="See which batches are about to go off."
        >
          <div className="absolute top-[14%] -left-[18%] text-[3.2rem] sm:text-[5rem] lg:text-[5.5rem]">
            <span className="inline-block bg-(--lp-mint) px-[0.3em] py-[0.15em] text-[0.5em] font-semibold leading-none text-(--lp-mint-ink)">
              12 days
            </span>
            <span className="mt-[0.2em] block text-[0.5em] font-semibold leading-none">
              Batch 2207
            </span>
          </div>
        </Tile>

        <Tile
          className="col-span-1 row-span-2 lg:col-span-3 lg:col-start-4 lg:row-span-2 lg:row-start-3"
          tone={GREEN}
          name="MoMo, cards and cash"
          line="Take any, or split one bill."
        >
          <p className="absolute -top-[2%] -left-[4%] text-[3rem] font-semibold leading-none tabular-nums sm:text-[4.5rem] lg:text-[5rem]">
            {formatMoney(12850, "GHS")}
          </p>
        </Tile>

        <Tile
          className="col-span-1 row-span-2 lg:col-span-3 lg:col-start-4 lg:row-span-2 lg:row-start-5"
          tone={LIGHT}
          name="Staff and PINs"
          line="Each cashier signs in with a PIN."
        >
          <div className="absolute top-[6%] -right-[8%] flex -space-x-[0.35em] text-[3rem] sm:text-[4rem]">
            {DISCS.map((d) => (
              <span
                key={d.initials}
                className={`flex size-[1.4em] items-center justify-center rounded-full text-[0.45em] font-semibold ring-[0.08em] ring-(--lp-bg) ${d.tone}`}
              >
                {d.initials}
              </span>
            ))}
          </div>
        </Tile>

        <Tile
          className="col-span-2 row-span-2 lg:col-span-6 lg:col-start-7 lg:row-start-5"
          tone={SURFACE}
          name="Stock counts"
          line="Know what is on the shelf before a customer asks."
        >
          <div className="absolute top-[18%] -left-[2%] w-[115%] text-[2.5rem] lg:text-[3.5rem]">
            <div className="relative h-[0.3em] bg-(--lp-raise)">
              <motion.div
                className="h-full bg-(--lp-green)"
                initial={{ width: "0%" }}
                whileInView={{ width: "62%" }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ duration: 0.5, delay: 0.4, ease: [0.23, 1, 0.32, 1] }}
              />
              <motion.span
                className="absolute top-1/2 size-[0.8em] -translate-x-1/2 -translate-y-1/2 rounded-full bg-(--lp-ember)"
                initial={{ left: "0%" }}
                whileInView={{ left: "62%" }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ duration: 0.5, delay: 0.4, ease: [0.23, 1, 0.32, 1] }}
              />
            </div>
          </div>
        </Tile>

        <Tile
          className="col-span-2 row-span-2 lg:col-span-6 lg:col-start-1 lg:row-start-7"
          tone={GOLD}
          name="Receipts by SMS or email"
          line="Sent from the till the moment the customer pays."
        >
          <div className="absolute top-[12%] -right-[6%] bg-(--lp-black) px-[0.6em] py-[0.4em] text-[1.4rem] font-medium leading-snug text-(--lp-black-ink) sm:text-[2rem] lg:text-[2.2rem]">
            Receipt #SH-0481
            <br />
            {formatMoney(12850, "GHS")} paid
          </div>
        </Tile>

        <Tile
          className="col-span-1 row-span-2 lg:col-span-3 lg:col-start-7 lg:row-start-7"
          tone={LIGHT}
          name="Barcodes you print"
          line="Make labels for any product."
        >
          <div className="absolute top-[8%] -left-[6%] flex h-[2.6rem] items-stretch gap-[3px] sm:h-[4rem]">
            {[3, 1, 2, 1, 4, 1, 2, 3, 1, 2, 1, 3, 2, 1, 4, 2].map((w, i) => (
              <span
                key={i}
                className="bg-(--lp-ink)"
                style={{ width: `${w * 3}px` }}
              />
            ))}
          </div>
        </Tile>

        <Tile
          className="col-span-1 row-span-2 lg:col-span-3 lg:col-start-10 lg:row-start-7"
          tone={MID}
          name="Daily sales summary"
          line="Today's takings, ready at closing."
        >
          <p className="absolute -top-[2%] -left-[2%] text-[3rem] font-semibold leading-none tabular-nums sm:text-[4.5rem] lg:text-[5rem]">
            {formatMoney(246000, "GHS")}
          </p>
        </Tile>
      </div>
    </section>
  );
}
