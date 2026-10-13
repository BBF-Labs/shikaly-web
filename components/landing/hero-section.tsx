"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  WifiOff,
  Coins,
  Receipt,
  Smartphone,
  AlertCircle,
  Check,
} from "lucide-react";
import { EASINGS, SPRINGS, BUTTON_PRESS } from "@/lib/motion";

export function HeroSection() {
  const shouldReduceMotion = useReducedMotion();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: shouldReduceMotion ? 0 : 0.08,
        delayChildren: 0.05,
      },
    },
  };

  const itemFadeUp = {
    hidden: {
      opacity: 0,
      transform: shouldReduceMotion ? "translateY(0px)" : "translateY(16px)",
    },
    visible: {
      opacity: 1,
      transform: "translateY(0px)",
      transition: {
        duration: 0.45,
        ease: EASINGS.easeOut,
      },
    },
  };

  const cardVariants = {
    hidden: {
      opacity: 0,
      transform: shouldReduceMotion
        ? "scale(1) translateY(0px)"
        : "scale(0.96) translateY(20px)",
    },
    visible: {
      opacity: 1,
      transform: "scale(1) translateY(0px)",
      transition: shouldReduceMotion
        ? { duration: 0.3 }
        : SPRINGS.card,
    },
  };

  const metricItemVariants = {
    hidden: {
      opacity: 0,
      transform: shouldReduceMotion ? "translateY(0)" : "translateY(8px)",
    },
    visible: {
      opacity: 1,
      transform: "translateY(0)",
      transition: { duration: 0.35, ease: EASINGS.easeOut },
    },
  };

  return (
    <section className="relative overflow-hidden pt-12 pb-20 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-28">
      {/* Soft warm peach ambient glow shape in top right */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 0.75, scale: 1 }}
        transition={{ duration: 0.8, ease: EASINGS.easeOut }}
        className="pointer-events-none absolute -top-16 -right-24 h-140 w-140 rounded-full bg-[#FDE7D1] opacity-75 blur-3xl lg:h-170 lg:w-170"
        aria-hidden="true"
      />

      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          
          {/* Left Column: Headline & Value Prop */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="lg:col-span-6 space-y-6"
          >
            {/* Eyebrow */}
            <motion.div
              variants={itemFadeUp}
              className="inline-flex items-center gap-2 text-xs sm:text-[13px] font-extrabold uppercase tracking-wider text-[#EA580C]"
            >
              <span>✦</span>
              <span>For shops, pharmacies & growing businesses in Ghana</span>
            </motion.div>

            {/* Main Headline */}
            <motion.h1
              variants={itemFadeUp}
              className="text-5xl sm:text-6xl lg:text-[72px] font-extrabold tracking-tight text-[#141514] leading-[1.06]"
            >
              Sell more.
              <br />
              Worry <span className="text-[#EA580C]">less.</span>
              <br />
              Grow every day.
            </motion.h1>

            {/* Description */}
            <motion.p
              variants={itemFadeUp}
              className="max-w-xl text-base sm:text-lg text-[#555655] leading-relaxed font-normal"
            >
              One simple app for your sales, stock and money. It keeps working
              when the internet goes off, and tells you what&apos;s happening in
              every shop.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              variants={itemFadeUp}
              className="flex flex-wrap items-center gap-4 pt-2"
            >
              <motion.div whileTap={BUTTON_PRESS}>
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#EA580C] px-8 py-3.5 text-base font-bold text-white shadow-sm transition-colors hover:bg-[#D04A08]"
                >
                  <span>Start free pilot</span>
                  <span>→</span>
                </Link>
              </motion.div>
              <motion.div whileTap={BUTTON_PRESS}>
                <a
                  href="#contact"
                  className="inline-flex items-center justify-center rounded-full border border-[#141514] bg-transparent px-8 py-3.5 text-base font-bold text-[#141514] transition-colors hover:bg-black/5"
                >
                  Book a demo
                </a>
              </motion.div>
            </motion.div>
          </motion.div>

          {/* Right Column: Live Store Card Mockup */}
          <div className="lg:col-span-6">
            <motion.div
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              className="relative mx-auto max-w-lg rounded-3xl bg-white p-6 sm:p-7 shadow-xl shadow-black/5 border border-black/5"
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-5 border-b border-black/5">
                <div className="text-lg font-extrabold text-[#141514]">
                  Osu Branch · Today
                </div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#D4F4E4] px-3 py-1 text-xs font-bold text-[#0D6832]">
                  <motion.span
                    animate={
                      shouldReduceMotion
                        ? {}
                        : { opacity: [0.5, 1, 0.5] }
                    }
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="inline-flex"
                  >
                    <WifiOff className="w-3.5 h-3.5" />
                  </motion.span>
                  <span>Offline · 14 sales will sync</span>
                </div>
              </div>

              {/* 2x2 Metric Cards Grid */}
              <motion.div
                variants={{
                  hidden: { opacity: 0 },
                  visible: {
                    opacity: 1,
                    transition: {
                      staggerChildren: 0.05,
                      delayChildren: 0.15,
                    },
                  },
                }}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-2 gap-3.5 my-5"
              >
                {/* 1. Money in today */}
                <motion.div
                  variants={metricItemVariants}
                  whileHover={
                    shouldReduceMotion
                      ? {}
                      : { transform: "translateY(-2px)" }
                  }
                  transition={{ duration: 0.16, ease: EASINGS.easeOut }}
                  className="rounded-2xl bg-[#FFF5EA] p-4 flex flex-col justify-between transition-shadow hover:shadow-sm cursor-default"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#666666] mb-2">
                    <Coins className="w-4 h-4 text-[#EA580C]" />
                    <span>Money in today</span>
                  </div>
                  <div>
                    <div className="text-xl sm:text-2xl font-extrabold text-[#141514] tracking-tight">
                      GH₵ 18,240
                    </div>
                    <div className="text-[11px] sm:text-xs font-semibold text-[#0D6832] mt-0.5">
                      ↑ 12.4% vs last week
                    </div>
                  </div>
                </motion.div>

                {/* 2. Sales made */}
                <motion.div
                  variants={metricItemVariants}
                  whileHover={
                    shouldReduceMotion
                      ? {}
                      : { transform: "translateY(-2px)" }
                  }
                  transition={{ duration: 0.16, ease: EASINGS.easeOut }}
                  className="rounded-2xl bg-[#E5F7EE] p-4 flex flex-col justify-between transition-shadow hover:shadow-sm cursor-default"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#666666] mb-2">
                    <Receipt className="w-4 h-4 text-[#0D6832]" />
                    <span>Sales made</span>
                  </div>
                  <div>
                    <div className="text-xl sm:text-2xl font-extrabold text-[#141514] tracking-tight">
                      412
                    </div>
                    <div className="text-[11px] sm:text-xs font-medium text-[#666666] mt-0.5">
                      3 cashiers on shift
                    </div>
                  </div>
                </motion.div>

                {/* 3. MoMo received */}
                <motion.div
                  variants={metricItemVariants}
                  whileHover={
                    shouldReduceMotion
                      ? {}
                      : { transform: "translateY(-2px)" }
                  }
                  transition={{ duration: 0.16, ease: EASINGS.easeOut }}
                  className="rounded-2xl bg-[#EDF2FE] p-4 flex flex-col justify-between transition-shadow hover:shadow-sm cursor-default"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#666666] mb-2">
                    <Smartphone className="w-4 h-4 text-[#2563EB]" />
                    <span>MoMo received</span>
                  </div>
                  <div>
                    <div className="text-xl sm:text-2xl font-extrabold text-[#141514] tracking-tight">
                      GH₵ 9,870
                    </div>
                    <div className="text-[11px] sm:text-xs font-medium text-[#666666] mt-0.5">
                      Paid to you tomorrow
                    </div>
                  </div>
                </motion.div>

                {/* 4. Expiring soon */}
                <motion.div
                  variants={metricItemVariants}
                  whileHover={
                    shouldReduceMotion
                      ? {}
                      : { transform: "translateY(-2px)" }
                  }
                  transition={{ duration: 0.16, ease: EASINGS.easeOut }}
                  className="rounded-2xl bg-[#FFEAE8] p-4 flex flex-col justify-between transition-shadow hover:shadow-sm cursor-default"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#666666] mb-2">
                    <AlertCircle className="w-4 h-4 text-[#DC2626]" />
                    <span>Expiring soon</span>
                  </div>
                  <div>
                    <div className="text-xl sm:text-2xl font-extrabold text-[#141514] tracking-tight">
                      7 batches
                    </div>
                    <div className="text-[11px] sm:text-xs font-medium text-[#666666] mt-0.5">
                      Within 30 days
                    </div>
                  </div>
                </motion.div>
              </motion.div>

              {/* What happened today notification box */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.35, duration: 0.4 }}
                className="rounded-2xl bg-[#FAF8F5] p-4 border border-black/5 space-y-2"
              >
                <div className="text-xs font-extrabold text-[#141514]">
                  What happened today
                </div>
                <div className="flex items-start gap-2 text-xs text-[#444544]">
                  <Check className="w-3.5 h-3.5 text-[#0D6832] shrink-0 mt-0.5" />
                  <span>
                    Refund of <strong>GH₵ 420</strong> okayed by Ama (manager)
                  </span>
                </div>
                <div className="flex items-start gap-2 text-xs text-[#666666]">
                  <span className="w-3.5 text-center text-[#EA580C] font-bold">·</span>
                  <span>
                    Kofi wants to change 38 prices, waiting for a second okay
                  </span>
                </div>
              </motion.div>
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
}
