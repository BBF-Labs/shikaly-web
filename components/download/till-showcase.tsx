"use client";

import { motion } from "framer-motion";
import type React from "react";
import {
  Coins,
  Laptop,
  Printer,
  ScanBarcode,
  Server,
  WifiOff,
} from "lucide-react";

const TILES = [
  {
    icon: Laptop,
    label: "The till",
    tone: "bg-(--lp-bg) text-(--lp-ink)",
    x: 30,
    y: 12,
    size: 26,
    rotate: -4,
  },
  {
    icon: WifiOff,
    label: "Sells offline",
    tone: "bg-(--lp-ember) text-(--lp-ember-ink)",
    x: 4,
    y: 8,
    size: 20,
    rotate: -8,
  },
  {
    icon: Printer,
    label: "Prints receipts",
    tone: "bg-(--lp-mint) text-(--lp-mint-ink)",
    x: 62,
    y: 6,
    size: 21,
    rotate: 6,
  },
  {
    icon: ScanBarcode,
    label: "Scanner ready",
    tone: "bg-(--lp-black) text-(--lp-black-ink)",
    x: 8,
    y: 52,
    size: 21,
    rotate: 5,
  },
  {
    icon: Coins,
    label: "MoMo and cards",
    tone: "bg-(--lp-ember) text-(--lp-ember-ink)",
    x: 38,
    y: 56,
    size: 22,
    rotate: -5,
  },
  {
    icon: Server,
    label: "Syncs when online",
    tone: "bg-(--lp-bg) text-(--lp-ink)",
    x: 70,
    y: 50,
    size: 22,
    rotate: 4,
  },
];

const FACTS = [
  { figure: "0", label: "bars of internet needed" },
  { figure: "58 + 80mm", label: "receipt paper sizes" },
  { figure: "1 min", label: "to install" },
];

export function TillShowcase() {
  return (
    <section className="grid gap-2 p-2 lg:grid-cols-12">
      <div
        data-reveal="0"
        className="relative grid grid-cols-3 content-center gap-x-3 gap-y-6 overflow-hidden rounded-[1.25rem] bg-(--lp-green) p-5 lg:col-span-8 lg:block lg:min-h-[34rem] lg:p-0"
      >
        {TILES.map((tile, i) => (
          <motion.div
            key={tile.label}
            className="lg:absolute lg:top-(--tile-y) lg:left-(--tile-x) lg:w-(--tile-size)"
            style={
              {
                "--tile-x": `${tile.x}%`,
                "--tile-y": `${tile.y}%`,
                "--tile-size": `${tile.size}%`,
                rotate: tile.rotate,
              } as unknown as React.CSSProperties
            }
            initial={{ opacity: 0, scale: 0.85, y: 16 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{
              duration: 0.5,
              delay: 0.1 + i * 0.09,
              ease: [0.23, 1, 0.32, 1],
            }}
          >
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{
                duration: 5.5,
                repeat: Infinity,
                ease: "easeInOut",
                delay: i * -0.9,
              }}
            >
              <div
                className={`flex aspect-square items-center justify-center rounded-[1.25rem] ${tile.tone}`}
              >
                <tile.icon
                  className="size-[46%]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </div>
              <p className="mt-2 text-center text-[15px] leading-tight font-medium text-(--lp-green-ink) lg:text-[17px]">
                {tile.label}
              </p>
            </motion.div>
          </motion.div>
        ))}
      </div>
      <div className="grid gap-2 lg:col-span-4">
        <div
          data-reveal="1"
          className="flex flex-col justify-end rounded-[1.25rem] bg-(--lp-black) p-6 text-(--lp-black-ink) lg:p-10"
        >
          <h2 className="lp-head text-[clamp(2.25rem,4vw,4rem)]">
            Built for the counter
          </h2>
          <p className="mt-4 max-w-[34ch] text-[18px] opacity-90">
            A real till for real queues: fast to learn, hard to break and happy
            without a connection.
          </p>
        </div>
        <ul className="grid grid-cols-3 gap-2">
          {FACTS.map((fact, i) => (
            <li
              key={fact.label}
              data-reveal={String(i + 2)}
              className={`flex min-h-36 flex-col justify-between rounded-[1.25rem] p-4 ${["bg-(--lp-ember) text-(--lp-ember-ink)", "bg-(--lp-mint) text-(--lp-mint-ink)", "bg-(--lp-surface) text-(--lp-ink)"][i]}`}
            >
              <p className="text-[clamp(1.25rem,2vw,1.75rem)] leading-none font-semibold tracking-[-0.03em]">
                {fact.figure}
              </p>
              <p className="text-[15px] leading-snug">{fact.label}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
