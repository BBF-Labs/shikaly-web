"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Wifi,
  WifiOff,
  Coins,
  Receipt,
  Smartphone,
  AlertCircle,
  Check,
  Star,
  RefreshCw,
  Plus,
} from "lucide-react";
import { EASINGS, SPRINGS, BUTTON_PRESS } from "@/lib/motion";

export function HeroSection() {
  const shouldReduceMotion = useReducedMotion();
  
  // Interactive Offline Simulator State
  const [isOffline, setIsOffline] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [salesCount, setSalesCount] = useState(412);
  const [moneyIn, setMoneyIn] = useState(18240);
  const [simulatedSales, setSimulatedSales] = useState<
    { id: string; name: string; amount: number; time: string; offline: boolean }[]
  >([]);

  const handleToggleNetwork = () => {
    if (!isOffline) {
      // Go Offline
      setIsOffline(true);
      // Simulate taking a sale immediately while offline
      const newAmount = 45;
      setSalesCount((prev) => prev + 1);
      setMoneyIn((prev) => prev + newAmount);
      setSimulatedSales((prev) => [
        {
          id: Math.random().toString(),
          name: "Amoxicillin 500mg (2 strips)",
          amount: newAmount,
          time: "Just now",
          offline: true,
        },
        ...prev,
      ]);
    } else {
      // Reconnecting -> Syncing
      setSyncing(true);
      setTimeout(() => {
        setIsOffline(false);
        setSyncing(false);
      }, 700);
    }
  };

  const handleAddQuickSale = () => {
    const saleItems = [
      { name: "Paracetamol Syrup 100ml", amount: 35 },
      { name: "Vitamin C 1000mg Tabs", amount: 60 },
      { name: "Lonart DS Malaria Pack", amount: 85 },
      { name: "Surgical Spirit 200ml", amount: 25 },
    ];
    const picked = saleItems[Math.floor(Math.random() * saleItems.length)];
    setSalesCount((prev) => prev + 1);
    setMoneyIn((prev) => prev + picked.amount);
    setSimulatedSales((prev) => [
      {
        id: Math.random().toString(),
        name: picked.name,
        amount: picked.amount,
        time: "Just now",
        offline: isOffline,
      },
      ...prev,
    ]);
  };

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
          
          {/* Left Column: Headline, Social Proof & CTAs */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="lg:col-span-6 space-y-6"
          >
            {/* Eyebrow */}
            <motion.div
              variants={itemFadeUp}
              className="inline-flex items-center gap-2 rounded-full bg-[#FFF5EA] px-4 py-1.5 text-xs sm:text-[13px] font-extrabold uppercase tracking-wider text-[#EA580C] border border-[#EA580C]/15"
            >
              <span>✦</span>
              <span>For physical shops, pharmacies, students & social sellers</span>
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
              One simple app for your sales, stock and money. Built for physical
              counters, campus hustles, and social sellers on WhatsApp &amp; Snapchat.
              Keep selling when the internet dies, drop instant MoMo checkout links,
              and see every sale in real time.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              variants={itemFadeUp}
              className="flex flex-wrap items-center gap-4 pt-2"
            >
              <motion.div whileTap={BUTTON_PRESS}>
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#EA580C] px-8 py-3.5 text-base font-bold text-white shadow-md shadow-[#EA580C]/20 transition-colors hover:bg-[#D04A08]"
                >
                  <span>Start free pilot</span>
                  <span>→</span>
                </Link>
              </motion.div>
              <motion.div whileTap={BUTTON_PRESS}>
                <a
                  href="#contact"
                  className="inline-flex items-center justify-center rounded-full border border-[#141514] bg-white px-8 py-3.5 text-base font-bold text-[#141514] shadow-sm transition-colors hover:bg-black/5"
                >
                  Book a demo
                </a>
              </motion.div>
            </motion.div>

            {/* Social Proof Micro-Row */}
            <motion.div
              variants={itemFadeUp}
              className="flex items-center gap-3 pt-3 text-xs text-[#666766] font-semibold"
            >
              <div className="flex items-center text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>
              <span className="text-[#141514] font-extrabold">4.9 / 5</span>
              <span>·</span>
              <span>Trusted by 150+ shops, campus hustles &amp; social sellers</span>
            </motion.div>
          </motion.div>

          {/* Right Column: Interactive Live Till Simulator */}
          <div className="lg:col-span-6">
            <motion.div
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              className={`relative mx-auto max-w-lg rounded-[32px] bg-white p-6 sm:p-7 card-sheen border transition-all duration-300 ${
                isOffline ? "border-[#0D6832]/30 ring-4 ring-[#0D6832]/10" : "border-black/5"
              }`}
            >
              {/* Header with Interactive Network Switch */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-black/5">
                <div>
                  <div className="text-lg font-extrabold text-[#141514] flex items-center gap-2">
                    <span>Osu Branch · Till 1</span>
                    <span className="flex h-2 w-2 rounded-full bg-[#0D6832]" />
                  </div>
                  <div className="text-[11px] font-semibold text-[#777877]">
                    Tap below to simulate internet cuts
                  </div>
                </div>

                {/* Network Simulator Toggle Pill */}
                <button
                  type="button"
                  onClick={handleToggleNetwork}
                  className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer shadow-sm select-none ${
                    isOffline
                      ? "bg-[#D4F4E4] text-[#0D6832] border border-[#0D6832]/20 hover:bg-[#C2EED7]"
                      : "bg-[#F3F4F6] text-[#374151] border border-black/5 hover:bg-[#E5E7EB]"
                  }`}
                  title="Click to toggle network simulation"
                >
                  {syncing ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#EA580C]" />
                      <span>Syncing sales...</span>
                    </>
                  ) : isOffline ? (
                    <>
                      <WifiOff className="w-3.5 h-3.5 text-[#0D6832]" />
                      <span>Offline Mode active</span>
                    </>
                  ) : (
                    <>
                      <Wifi className="w-3.5 h-3.5 text-[#0D6832]" />
                      <span>Online · Cloud synced</span>
                    </>
                  )}
                </button>
              </div>

              {/* 2x2 Metric Cards Grid */}
              <div className="grid grid-cols-2 gap-3.5 my-5">
                {/* 1. Money in today */}
                <motion.div
                  whileHover={shouldReduceMotion ? {} : { transform: "translateY(-2px)" }}
                  transition={{ duration: 0.16, ease: EASINGS.easeOut }}
                  className="rounded-2xl bg-[#FFF5EA] p-4 flex flex-col justify-between transition-shadow hover:shadow-sm cursor-default border border-[#EA580C]/10"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#666666] mb-2">
                    <Coins className="w-4 h-4 text-[#EA580C]" />
                    <span>Money in today</span>
                  </div>
                  <div>
                    <div className="text-xl sm:text-2xl font-extrabold text-[#141514] tracking-tight tabular-nums">
                      GH₵ {moneyIn.toLocaleString()}
                    </div>
                    <div className="text-[11px] sm:text-xs font-semibold text-[#0D6832] mt-0.5">
                      ↑ 12.4% vs last week
                    </div>
                  </div>
                </motion.div>

                {/* 2. Sales made */}
                <motion.div
                  whileHover={shouldReduceMotion ? {} : { transform: "translateY(-2px)" }}
                  transition={{ duration: 0.16, ease: EASINGS.easeOut }}
                  className="rounded-2xl bg-[#E5F7EE] p-4 flex flex-col justify-between transition-shadow hover:shadow-sm cursor-default border border-[#0D6832]/10"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#666666] mb-2">
                    <Receipt className="w-4 h-4 text-[#0D6832]" />
                    <span>Sales made</span>
                  </div>
                  <div>
                    <div className="text-xl sm:text-2xl font-extrabold text-[#141514] tracking-tight tabular-nums">
                      {salesCount}
                    </div>
                    <div className="text-[11px] sm:text-xs font-medium text-[#666666] mt-0.5">
                      3 cashiers on shift
                    </div>
                  </div>
                </motion.div>

                {/* 3. MoMo received */}
                <motion.div
                  whileHover={shouldReduceMotion ? {} : { transform: "translateY(-2px)" }}
                  transition={{ duration: 0.16, ease: EASINGS.easeOut }}
                  className="rounded-2xl bg-[#EDF2FE] p-4 flex flex-col justify-between transition-shadow hover:shadow-sm cursor-default border border-[#2563EB]/10"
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
                  whileHover={shouldReduceMotion ? {} : { transform: "translateY(-2px)" }}
                  transition={{ duration: 0.16, ease: EASINGS.easeOut }}
                  className="rounded-2xl bg-[#FFEAE8] p-4 flex flex-col justify-between transition-shadow hover:shadow-sm cursor-default border border-[#DC2626]/10"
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
              </div>

              {/* What happened today notification box with simulator action */}
              <div className="rounded-2xl bg-[#FAF8F5] p-4 border border-black/5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-extrabold text-[#141514]">
                    Live till activity
                  </div>
                  <button
                    type="button"
                    onClick={handleAddQuickSale}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#EA580C] hover:underline cursor-pointer select-none"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Simulate sale</span>
                  </button>
                </div>

                {/* Simulated Realtime Feed */}
                <AnimatePresence initial={false}>
                  {simulatedSales.slice(0, 2).map((sale) => (
                    <motion.div
                      key={sale.id}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.25, ease: EASINGS.easeOut }}
                      className="flex items-center justify-between text-xs py-1 border-b border-black/5"
                    >
                      <div className="flex items-center gap-2 text-[#141514]">
                        <span className="flex h-2 w-2 rounded-full bg-[#EA580C]" />
                        <span className="font-semibold">{sale.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-[#0D6832]">
                          GH₵ {sale.amount}
                        </span>
                        {sale.offline ? (
                          <span className="rounded bg-[#D4F4E4] px-1.5 py-0.5 text-[9px] font-bold text-[#0D6832]">
                            Saved on till
                          </span>
                        ) : (
                          <span className="rounded bg-[#EDF2FE] px-1.5 py-0.5 text-[9px] font-bold text-[#2563EB]">
                            Cloud synced
                          </span>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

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
              </div>
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
}
