"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

import { LP_BUTTON_GOLD } from "./button-styles";

const STORAGE_KEY = "shikaly-cookie-consent";
const OPEN_EVENT = "shikaly:open-cookie-settings";
const EASE_OUT = [0.23, 1, 0.32, 1] as const;

interface Choices {
  analytics: boolean;
  marketing: boolean;
}

const ROWS: {
  key: keyof Choices | "necessary";
  title: string;
  text: string;
}[] = [
  {
    key: "necessary",
    title: "Needed to run the site",
    text: "Keeps you signed in and remembers your theme. These are always on.",
  },
  {
    key: "analytics",
    title: "Usage statistics",
    text: "Helps us see which pages are useful so we can improve them.",
  },
  {
    key: "marketing",
    title: "Marketing",
    text: "Lets us measure our adverts. We do not use this today.",
  },
];

function readChoices(): Choices | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Choices) : null;
  } catch {
    return null;
  }
}

function saveChoices(choices: Choices) {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...choices, savedAt: new Date().toISOString() }),
    );
  } catch {
    return;
  }
}

export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

export function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [custom, setCustom] = useState(false);
  const [choices, setChoices] = useState<Choices>({
    analytics: false,
    marketing: false,
  });

  useEffect(() => {
    const saved = readChoices();
    let timer = 0;
    if (saved) setChoices({ analytics: !!saved.analytics, marketing: !!saved.marketing });
    else timer = window.setTimeout(() => setVisible(true), 900);
    const reopen = () => {
      const current = readChoices();
      if (current) setChoices({ analytics: !!current.analytics, marketing: !!current.marketing });
      setCustom(true);
      setVisible(true);
    };
    window.addEventListener(OPEN_EVENT, reopen);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(OPEN_EVENT, reopen);
    };
  }, []);

  const finish = (next: Choices) => {
    saveChoices(next);
    setChoices(next);
    setVisible(false);
    setCustom(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.section
          role="dialog"
          aria-label="Cookie preferences"
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 28 }}
          transition={{ duration: 0.3, ease: EASE_OUT }}
          className="fixed right-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-3 z-[70] mx-auto max-w-[34rem] rounded-[1.25rem] bg-(--lp-black) p-5 text-(--lp-black-ink) shadow-[0_24px_60px_rgb(0_0_0/0.3)] sm:left-auto sm:mx-0 sm:right-5 sm:bottom-5"
        >
          <AnimatePresence mode="wait" initial={false}>
            {custom ? (
              <motion.div
                key="custom"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                <p className="text-[24px] leading-tight font-semibold">
                  Your cookie choices
                </p>
                <ul className="mt-4 grid gap-2">
                  {ROWS.map((row) => {
                    const locked = row.key === "necessary";
                    const on = locked ? true : choices[row.key as keyof Choices];
                    return (
                      <li
                        key={row.key}
                        className="flex items-center justify-between gap-4 rounded-[0.75rem] bg-(--lp-black-ink)/8 p-3"
                      >
                        <div>
                          <p className="text-[18px] font-medium">{row.title}</p>
                          <p className="text-[15px] opacity-80">{row.text}</p>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={on}
                          aria-label={row.title}
                          disabled={locked}
                          onClick={() =>
                            setChoices((c) => ({
                              ...c,
                              [row.key]: !c[row.key as keyof Choices],
                            }))
                          }
                          className="relative h-8 w-14 shrink-0 cursor-pointer rounded-full transition-colors duration-200 disabled:cursor-default disabled:opacity-60"
                          style={{ background: on ? "var(--lp-green)" : "#4a4c49" }}
                        >
                          <motion.span
                            className="absolute top-1 left-1 size-6 rounded-full bg-(--lp-ember)"
                            animate={{ x: on ? 24 : 0 }}
                            transition={{ duration: 0.2, ease: EASE_OUT }}
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => finish(choices)}
                    className={`${LP_BUTTON_GOLD} h-12 cursor-pointer text-[18px]`}
                  >
                    Save choices
                  </button>
                  <button
                    type="button"
                    onClick={() => setCustom(false)}
                    className="lp-btn h-12 cursor-pointer rounded-full px-5 text-[18px] font-medium hover:bg-(--lp-black-ink)/10"
                  >
                    Back
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="simple"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                <p className="text-[24px] leading-tight font-semibold">
                  Cookies, your call
                </p>
                <p className="mt-2 text-[18px] opacity-90">
                  We use a few cookies to keep you signed in and to see what
                  helps. Choose what you are happy with. Read more in our{" "}
                  <a className="underline underline-offset-4" href="/cookies">
                    cookie policy
                  </a>
                  .
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => finish({ analytics: true, marketing: true })}
                    className={`${LP_BUTTON_GOLD} h-12 cursor-pointer text-[18px]`}
                  >
                    Accept all
                  </button>
                  <button
                    type="button"
                    onClick={() => finish({ analytics: false, marketing: false })}
                    className="lp-btn h-12 cursor-pointer rounded-full bg-(--lp-black-ink)/10 px-5 text-[18px] font-medium hover:bg-(--lp-black-ink)/20"
                  >
                    Only what is needed
                  </button>
                  <button
                    type="button"
                    onClick={() => setCustom(true)}
                    className="lp-btn h-12 cursor-pointer rounded-full px-5 text-[18px] font-medium underline underline-offset-4 hover:bg-(--lp-black-ink)/10"
                  >
                    Choose
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
