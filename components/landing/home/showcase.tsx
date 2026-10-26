"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { ShopScene, type SceneKind } from "./shop-scenes";

interface Answer {
  kind: SceneKind;
  match: string[];
  title: string;
  rows: string[];
}

const ANSWERS: Answer[] = [
  {
    kind: "pharmacy",
    match: ["pharm", "chemist", "drug", "medic"],
    title: "Set up for a pharmacy",
    rows: [
      "Batches and expiry dates, so nothing past date is sold",
      "Restricted medicines wait for a pharmacist to approve",
      "Sales keep going when the internet drops",
    ],
  },
  {
    kind: "boutique",
    match: ["cloth", "fashion", "boutique", "shoe", "dress", "wear"],
    title: "Set up for a boutique",
    rows: [
      "Every size and colour as its own line",
      "Barcode labels you print yourself",
      "A customer screen that shows the total",
    ],
  },
  {
    kind: "supermarket",
    match: ["supermarket", "provision", "grocer", "mart", "store"],
    title: "Set up for a supermarket",
    rows: [
      "Scan at the counter and split a bill across cash and MoMo",
      "Cash up each cashier's shift at closing",
      "Several tills working on one branch",
    ],
  },
  {
    kind: "seller",
    match: [],
    title: "Set up for a social seller",
    rows: [
      "Send a link or QR code and get paid by MoMo",
      "Receipts by SMS or email",
      "Sell from your phone",
    ],
  },
];

const EXAMPLES = [
  "I run a pharmacy",
  "I sell clothes",
  "I own a supermarket",
  "I sell on Instagram",
];

const NEUTRAL: Answer = {
  kind: "seller",
  match: [],
  title: "Set up for any shop",
  rows: [
    "Tell us what you sell and we will set it up with you",
    "Works offline, takes MoMo and cards, counts your stock",
    "Start free and add tills when you grow",
  ],
};

function answerFor(text: string): Answer {
  const words = text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  if (words.length === 0) return ANSWERS[0];
  const found = ANSWERS.find((a) =>
    a.match.some((m) => words.some((w) => w.startsWith(m))),
  );
  if (found) return found;
  if (words.some((w) => ["instagram", "whatsapp", "online", "phone", "social", "tiktok"].includes(w))) {
    return ANSWERS[ANSWERS.length - 1];
  }
  return NEUTRAL;
}

export function Showcase() {
  const [text, setText] = useState(EXAMPLES[0]);
  const answer = answerFor(text);
  const sceneKind = answer === NEUTRAL ? "seller" : answer.kind;

  return (
    <section
      id="industries"
      className="lp-wrap grid min-h-[90svh] scroll-mt-20 items-center gap-12 py-16 lg:grid-cols-[1.15fr_0.85fr]"
    >
      <div className="flex flex-col justify-center gap-12">
      <div data-reveal="0">
        <h2 className="sr-only">Set up for what you sell</h2>
        <label htmlFor="showcase-input" className="sr-only">
          Type what you sell
        </label>
        <input
          id="showcase-input"
          data-ui
          value={text}
          onChange={(e) => setText(e.target.value)}
          spellCheck={false}
          maxLength={60}
          placeholder="Type what you sell"
          aria-controls="showcase-answer"
          className="lp-display w-full border-0 border-b-4 border-(--lp-ink)/25 bg-transparent p-0 pb-2 placeholder:text-(--lp-muted) focus-visible:border-(--lp-ink) text-[10vw] caret-(--lp-ember) outline-none sm:text-[clamp(2.5rem,4.6vw,5rem)]"
        />
        <div
          id="showcase-answer"
          aria-live="polite"
          key={answer.title}
          className="lp-fade mt-12 max-w-[560px] rounded-[1.25rem] bg-(--lp-ember) p-6 text-(--lp-ember-ink)"
        >
          <p className="text-[24px] font-semibold">{answer.title}</p>
          <ul className="mt-4 space-y-2.5 text-[18px]">
            {answer.rows.map((row, i) => (
              <motion.li
                key={row}
                className="flex gap-3"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: 0.08 + i * 0.04, ease: [0.23, 1, 0.32, 1] }}
              >
                <span
                  aria-hidden="true"
                  className="mt-[0.6em] size-2 shrink-0 rounded-full bg-(--lp-mint)"
                />
                <span>{row}</span>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
      <div data-reveal="2" className="flex flex-wrap gap-2">
        {EXAMPLES.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => setText(example)}
            className="lp-btn h-11 cursor-pointer rounded-full bg-(--lp-surface) px-5 text-[18px] font-medium hover:bg-(--lp-raise)"
          >
            {example}
          </button>
        ))}
      </div>
      </div>
      <div data-reveal="2" className="relative">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={sceneKind}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
          >
            <ShopScene kind={sceneKind} />
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
