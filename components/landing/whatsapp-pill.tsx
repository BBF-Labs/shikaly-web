"use client";

import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle, X } from "lucide-react";
import { useEffect, useState } from "react";

const WHATSAPP_URL =
  "https://wa.me/233599835538?text=Hello%20Shikaly%20team%2C%20I%20would%20like%20to%20learn%20more%20about%20setting%20up%20my%20shop";
const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const HINT_DELAY_MS = 5000;
const HINT_VISIBLE_MS = 6000;

export function WhatsAppPill() {
  const [visible, setVisible] = useState(true);
  const [hint, setHint] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const show = window.setTimeout(() => setHint(true), HINT_DELAY_MS);
    const hide = window.setTimeout(() => setHint(false), HINT_DELAY_MS + HINT_VISIBLE_MS);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, []);

  if (!visible) return null;

  const expanded = hint || hovered;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 1.2, ease: EASE_OUT }}
      className="fixed right-4 bottom-[max(1.5rem,env(safe-area-inset-bottom))] z-40 flex items-center gap-2 sm:right-6"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <AnimatePresence>
        {expanded && (
          <motion.button
            type="button"
            aria-label="Hide the WhatsApp button"
            onClick={() => setVisible(false)}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.15, ease: EASE_OUT }}
            className="flex size-11 cursor-pointer items-center justify-center rounded-full bg-(--lp-black) text-(--lp-black-ink) hover:bg-[#2a2b2a]"
          >
            <X className="size-4" aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>
      <motion.a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        whileTap={{ scale: 0.97 }}
        layout
        transition={{ duration: 0.25, ease: EASE_OUT }}
        className="flex h-14 items-center gap-3 rounded-full bg-(--lp-green) pr-5 pl-4 text-(--lp-green-ink) select-none"
      >
        <span className="relative flex size-6 items-center justify-center">
          <span
            aria-hidden="true"
            className="absolute inset-0 animate-ping rounded-full bg-(--lp-ember) opacity-40 motion-reduce:animate-none"
          />
          <MessageCircle className="relative size-6" aria-hidden="true" />
        </span>
        <AnimatePresence initial={false}>
          {expanded && (
            <motion.span
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: "auto" }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.2, ease: EASE_OUT }}
              className="overflow-hidden text-[18px] font-medium whitespace-nowrap"
            >
              Chat with us
            </motion.span>
          )}
        </AnimatePresence>
      </motion.a>
    </motion.div>
  );
}
