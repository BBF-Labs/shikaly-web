"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  Check,
  ArrowRight,
  BarChart3,
} from "lucide-react";
import { EASINGS, SPRINGS, BUTTON_PRESS } from "@/lib/motion";
import { IMAGES } from "@/lib/assets";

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

  const cardFloat = {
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

  return (
    <section className="relative overflow-hidden pt-12 pb-20 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-28 bg-[#FAF7F2]">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">

          {/* Left Column: Headline, Sub-copy & CTAs */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="lg:col-span-6 space-y-6"
          >
            {/* Live Status Eyebrow Pill */}
            <motion.div
              variants={itemFadeUp}
              className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-[13px] font-bold text-[#141514] ring-1 ring-[#E5DFD3]"
            >
              <span className="size-2.5 rounded-full bg-[#0F5132] animate-pulse" />
              <span>Live in Ghana · Works 100% Offline</span>
            </motion.div>

            {/* Editorial Display Headline */}
            <motion.h1
              variants={itemFadeUp}
              className="font-extrabold tracking-tight text-balance text-[44px] leading-[0.98] sm:text-6xl lg:text-[76px] text-[#141514]"
            >
              Everything you need to{" "}
              <span className="inline-block -rotate-1 rounded-full bg-[#EA580C] px-5 py-0.5 text-white">
                sell
              </span>{" "}
              in your shop.
            </motion.h1>

            {/* Sub-copy */}
            <motion.p
              variants={itemFadeUp}
              className="max-w-xl text-lg text-[#444544] leading-relaxed"
            >
              One simple app for your sales, stock and money. It keeps
              working when the internet goes off, and tells you what&apos;s
              happening in every shop.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              variants={itemFadeUp}
              className="flex flex-wrap items-center gap-4 pt-2"
            >
              <motion.div whileTap={BUTTON_PRESS}>
                <Link
                  href="/signup"
                  className="pressable inline-flex items-center justify-center gap-2 rounded-full bg-[#EA580C] px-7 min-h-13.5 text-base font-bold text-white hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-10px_rgb(234_88_12/0.6)] transition-all"
                >
                  <span>Start free pilot</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </motion.div>
              <motion.div whileTap={BUTTON_PRESS}>
                <a
                  href="#contact"
                  className="pressable inline-flex items-center justify-center rounded-full border-[1.5px] border-[#141514] text-[#141514] px-7 min-h-13.5 text-base font-bold hover:-translate-y-0.5 transition-all"
                >
                  Book a demo
                </a>
              </motion.div>
            </motion.div>

            {/* Trust Proof */}
            <motion.div
              variants={itemFadeUp}
              className="flex items-center gap-3 pt-3 text-sm text-[#6B726C] font-medium"
            >
              <div className="flex items-center gap-1.5">
                <Check className="w-4 h-4 text-[#0F5132]" />
                <span>No credit card</span>
              </div>
              <span className="text-[#E5DFD3]">·</span>
              <div className="flex items-center gap-1.5">
                <Check className="w-4 h-4 text-[#0F5132]" />
                <span>Free pilot plan</span>
              </div>
              <span className="text-[#E5DFD3]">·</span>
              <div className="flex items-center gap-1.5">
                <Check className="w-4 h-4 text-[#0F5132]" />
                <span>Works offline</span>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Column: Prominent product image with floating cards */}
          <div className="lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={shouldReduceMotion ? { duration: 0.3 } : SPRINGS.card}
              className="relative mx-auto max-w-lg"
            >
              {/* Main product image — large, prominent, rounded */}
              <div className="relative rounded-[32px] md:rounded-[40px] overflow-hidden ring-1 ring-[#E5DFD3] aspect-3/4 sm:aspect-4/5">
                <Image
                  src={IMAGES.POS_HERO}
                  alt="Modern Ghanaian retail checkout powered by Shikaly"
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                  priority
                />
                {/* Subtle bottom gradient for contrast with floating cards */}
                <div className="absolute inset-0 bg-linear-to-t from-black/30 via-transparent to-transparent" />

                {/* Status badge on image */}
                <div className="absolute top-5 right-5 flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 ring-1 ring-[#E5DFD3]">
                  <span className="size-2 rounded-full bg-[#0F5132] animate-pulse" />
                  <span className="text-[11px] font-bold text-[#141514]">
                    Live
                  </span>
                </div>
              </div>

              {/* Floating Card 1: Paid Order (top-left, overlapping image) */}
              <motion.div
                variants={cardFloat}
                initial="hidden"
                animate="visible"
                transition={{ delay: 0.3, ...SPRINGS.card }}
                className="absolute top-10 -left-2 sm:-left-12 z-10 rounded-[20px] bg-white text-[#141514] p-4 flex items-center gap-3 ring-1 ring-[#E5DFD3] shadow-[0_12px_32px_-8px_rgba(0,0,0,0.12)]"
              >
                <div className="size-10 rounded-xl bg-[#0F5132] text-white flex items-center justify-center shrink-0">
                  <Check className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold">GH₵ 85.00 Paid</div>
                  <div className="text-[11px] font-medium text-[#6B726C]">
                    Lonart DS Malaria Pack · Cash
                  </div>
                </div>
              </motion.div>

              {/* Floating Card 2: Revenue Chart (mid-right, brutalist shadow) */}
              <motion.div
                variants={cardFloat}
                initial="hidden"
                animate="visible"
                transition={{ delay: 0.5, ...SPRINGS.card }}
                className="absolute top-56 -right-2 sm:-right-6 z-10 rounded-[28px] bg-[#0B3A24] p-6 text-[#FAF7F2] shadow-[6px_6px_0_#EA580C] ring-1 ring-white/10"
              >
                <div className="text-[11px] font-semibold text-[#EA580C] uppercase tracking-wider mb-2">
                  This Week
                </div>
                <div className="text-2xl font-extrabold tracking-tight tabular-nums">
                  GH₵ 127,400
                </div>
                {/* Mini bar chart */}
                <div className="flex items-end gap-1.5 h-10 mt-3">
                  {[40, 65, 55, 80, 72, 90, 85].map((height, i) => (
                    <motion.div
                      key={i}
                      initial={{ height: 0 }}
                      animate={{ height: `${height}%` }}
                      transition={{
                        delay: 0.7 + i * 0.06,
                        duration: 0.4,
                        ease: EASINGS.easeOut,
                      }}
                      className={`w-3 rounded-sm ${
                        i === 5 ? "bg-[#EA580C]" : "bg-white/30"
                      }`}
                    />
                  ))}
                </div>
              </motion.div>

              {/* Floating Card 3: Payout Notification (bottom-left) */}
              <motion.div
                variants={cardFloat}
                initial="hidden"
                animate="visible"
                transition={{ delay: 0.7, ...SPRINGS.card }}
                className="absolute bottom-8 left-4 sm:left-8 z-10 rounded-[20px] bg-white text-[#141514] p-5 ring-1 ring-[#E5DFD3] shadow-[0_12px_32px_-8px_rgba(0,0,0,0.12)]"
              >
                <div className="flex items-center gap-2 mb-2">
                  <BarChart3 className="w-4 h-4 text-[#0F5132]" />
                  <span className="text-[11px] font-bold text-[#0F5132] uppercase tracking-wider">
                    Payout Sent
                  </span>
                </div>
                <div className="text-lg font-extrabold text-[#141514] tracking-tight">
                  GH₵ 9,860.00
                </div>
                <div className="text-xs font-medium text-[#6B726C] mt-0.5">
                  Sent to MTN MoMo ·· 4421
                </div>
              </motion.div>

            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
}
