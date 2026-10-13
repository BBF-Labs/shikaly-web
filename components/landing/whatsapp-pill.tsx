"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X } from "lucide-react";
import { BUTTON_PRESS, EASINGS } from "@/lib/motion";

export function WhatsAppPill() {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, transform: "scale(0.9) translateY(20px)" }}
        animate={{ opacity: 1, transform: "scale(1) translateY(0)" }}
        exit={{ opacity: 0, transform: "scale(0.9) translateY(20px)" }}
        transition={{ duration: 0.3, ease: EASINGS.easeOut }}
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2"
      >
        <motion.a
          whileTap={BUTTON_PRESS}
          whileHover={{ transform: "translateY(-2px)" }}
          href="https://wa.me/233240000000?text=Hello%20Shikaly%20team,%20I%20would%20like%20to%20learn%20more%20about%20setting%20up%20my%20shop"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2.5 rounded-full bg-[#144A3C] px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-xl shadow-black/15 border border-white/10 hover:bg-[#0E352B] transition-colors cursor-pointer select-none"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
          </span>
          <MessageCircle className="w-4 h-4 text-emerald-400" />
          <span>Chat with us on WhatsApp</span>
        </motion.a>

        <button
          type="button"
          onClick={() => setVisible(false)}
          className="flex h-7 w-7 items-center justify-center rounded-full bg-black/20 hover:bg-black/40 text-white/80 transition-colors cursor-pointer text-xs"
          aria-label="Dismiss WhatsApp pill"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </motion.div>
    </AnimatePresence>
  );
}
