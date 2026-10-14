"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Sprout, Rocket, Building2, Check, ArrowRight } from "lucide-react";
import { EASINGS, BUTTON_PRESS } from "@/lib/motion";

export function PricingSection() {
  const shouldReduceMotion = useReducedMotion();

  const cardVariants = {
    hidden: {
      opacity: 0,
      transform: shouldReduceMotion ? "translateY(0)" : "translateY(16px)",
    },
    visible: {
      opacity: 1,
      transform: "translateY(0)",
      transition: { duration: 0.45, ease: EASINGS.easeOut },
    },
  };

  return (
    <section id="pricing" className="scroll-mt-24 py-20 md:py-28 bg-[#F3EDE4] text-[#141514]">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        {/* Section Header */}
        <motion.div
          initial={{
            opacity: 0,
            transform: shouldReduceMotion ? "translateY(0)" : "translateY(14px)",
          }}
          whileInView={{ opacity: 1, transform: "translateY(0)" }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.5, ease: EASINGS.easeOut }}
          className="max-w-3xl mb-14"
        >
          <div className="text-[13px] font-bold tracking-[0.12em] uppercase text-[#0F5132] mb-4">
            Pricing
          </div>
          <h2 className="text-4xl sm:text-5xl lg:text-[56px] font-extrabold tracking-tight leading-[1.05] text-[#141514]">
            Start free.{" "}
            <span className="text-[#EA580C]">Grow when you&apos;re ready.</span>
          </h2>
          <p className="mt-5 text-base sm:text-lg text-[#444544] leading-relaxed">
            Pay a flat monthly fee, a small fee per sale, or a mix of both.
          </p>
        </motion.div>

        {/* Fee Callout */}
        <motion.div
          initial={{
            opacity: 0,
            transform: shouldReduceMotion ? "translateY(0)" : "translateY(12px)",
          }}
          whileInView={{ opacity: 1, transform: "translateY(0)" }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, ease: EASINGS.easeOut }}
          className="rounded-3xl bg-white p-3.5 sm:p-5 ring-1 ring-[#E5DFD3] shadow-sm mb-10 w-full max-w-md sm:max-w-lg"
        >
          <div className="flex items-center justify-between sm:justify-start gap-2.5 sm:gap-4">
            {/* Sale side */}
            <div className="flex-1 sm:flex-initial bg-[#FAF7F2] sm:bg-transparent rounded-2xl sm:rounded-none p-3 sm:p-0">
              <span className="block sm:hidden text-[10px] font-mono font-semibold uppercase tracking-wider text-[#6B726C] mb-0.5">
                Sale
              </span>
              <div className="text-lg sm:text-3xl font-extrabold text-[#141514] tracking-tight whitespace-nowrap">
                GH₵ 100 <span className="hidden sm:inline text-lg font-bold text-[#6B726C]">sale</span>
              </div>
            </div>

            {/* Transition Arrow */}
            <div className="shrink-0 size-8 sm:size-auto rounded-full bg-[#EA580C]/10 sm:bg-transparent flex items-center justify-center text-[#EA580C] font-extrabold text-base sm:text-2xl">
              →
            </div>

            {/* Merchant Receives side */}
            <div className="flex-1 sm:flex-initial bg-[#0F5132]/5 sm:bg-transparent rounded-2xl sm:rounded-none p-3 sm:p-0 text-right sm:text-left">
              <span className="block sm:hidden text-[10px] font-mono font-semibold uppercase tracking-wider text-[#0F5132] mb-0.5">
                You keep
              </span>
              <div className="text-lg sm:text-2xl font-extrabold text-[#0F5132] tracking-tight whitespace-nowrap">
                <span className="hidden sm:inline text-lg">You keep </span>GH₵ 98
              </div>
              <div className="text-[11px] sm:text-xs text-[#6B726C] font-medium whitespace-nowrap mt-0.5">
                2% processing fee only
              </div>
            </div>
          </div>
        </motion.div>

        {/* 3 Pricing Cards Grid */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                staggerChildren: shouldReduceMotion ? 0 : 0.08,
              },
            },
          }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16 items-stretch"
        >

          {/* 1. PILOT Card */}
          <motion.div
            variants={cardVariants}
            whileHover={shouldReduceMotion ? {} : { transform: "translateY(-3px)" }}
            transition={{ duration: 0.2, ease: EASINGS.easeOut }}
            className="rounded-[28px] p-7 bg-white ring-1 ring-[#E5DFD3] flex flex-col justify-between cursor-default"
          >
            <div>
              {/* Header */}
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0F5132] mb-4">
                <Sprout className="w-4 h-4" />
                <span>Pilot</span>
              </div>

              {/* Price */}
              <div className="text-4xl sm:text-5xl font-extrabold text-[#141514] tracking-tight mb-2">
                Free
              </div>
              <p className="text-sm text-[#6B726C] mb-8">
                For students, solo creators, and shops just getting started.
              </p>

              {/* Button */}
              <motion.div whileTap={BUTTON_PRESS}>
                <Link
                  href="/signup"
                  className="pressable w-full inline-flex items-center justify-center rounded-full border-[1.5px] border-[#141514] bg-transparent py-3.5 text-sm font-bold text-[#141514] transition-colors hover:bg-[#141514] hover:text-white mb-8"
                >
                  Start free pilot
                </Link>
              </motion.div>

              {/* Features List */}
              <ul className="space-y-3.5 text-sm text-[#444544]">
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#0F5132] shrink-0 mt-0.5" />
                  <span>Sell at counter or share links on WhatsApp &amp; Snapchat</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#0F5132] shrink-0 mt-0.5" />
                  <span>Accept MoMo &amp; cards with zero monthly software fee</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#0F5132] shrink-0 mt-0.5" />
                  <span>Great for campus hustles, thrift drops &amp; single tills</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#0F5132] shrink-0 mt-0.5" />
                  <span>1 phone or offline counter device</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#0F5132] shrink-0 mt-0.5" />
                  <span>Instant receipts for dispatch riders &amp; customers</span>
                </li>
              </ul>
            </div>
          </motion.div>

          {/* 2. BUSINESS Card (Featured — brutalist orange shadow) */}
          <motion.div
            variants={cardVariants}
            whileHover={shouldReduceMotion ? {} : { transform: "translateY(-5px)" }}
            transition={{ duration: 0.2, ease: EASINGS.easeOut }}
            className="rounded-[28px] p-7 bg-[#0B3A24] text-[#FAF7F2] shadow-[6px_6px_0_#EA580C] flex flex-col justify-between relative cursor-default"
          >
            <div>
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#EA580C]">
                  <Rocket className="w-4 h-4" />
                  <span>Business</span>
                </div>
                <span className="rounded-full bg-[#EA580C] px-3 py-1 text-[11px] font-extrabold text-white">
                  Most popular
                </span>
              </div>

              {/* Price */}
              <div className="text-4xl sm:text-5xl font-extrabold text-[#FAF7F2] tracking-tight mb-2">
                Per branch
              </div>
              <p className="text-sm text-[#FAF7F2]/60 mb-8">
                For growing businesses with staff and more than one shop.
              </p>

              {/* Button */}
              <motion.div whileTap={BUTTON_PRESS}>
                <Link
                  href="/signup"
                  className="pressable w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#EA580C] py-3.5 text-sm font-bold text-white hover:bg-[#D04A08] transition-colors mb-8"
                >
                  <span>Start 14-day trial</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </motion.div>

              {/* Features List */}
              <ul className="space-y-3.5 text-sm text-[#FAF7F2]/80">
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" />
                  <span>Everything in Pilot</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" />
                  <span>Many shops, move stock between them</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" />
                  <span>Choose what each worker can do</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" />
                  <span>Manager okay for big changes</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" />
                  <span>Extras: WhatsApp, smart insights, more devices</span>
                </li>
              </ul>
            </div>
          </motion.div>

          {/* 3. ENTERPRISE Card */}
          <motion.div
            variants={cardVariants}
            whileHover={shouldReduceMotion ? {} : { transform: "translateY(-3px)" }}
            transition={{ duration: 0.2, ease: EASINGS.easeOut }}
            className="rounded-[28px] p-7 bg-white ring-1 ring-[#E5DFD3] flex flex-col justify-between cursor-default"
          >
            <div>
              {/* Header */}
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0F5132] mb-4">
                <Building2 className="w-4 h-4" />
                <span>Enterprise</span>
              </div>

              {/* Price */}
              <div className="text-4xl sm:text-5xl font-extrabold text-[#141514] tracking-tight mb-2">
                Custom
              </div>
              <p className="text-sm text-[#6B726C] mb-8">
                Made-to-fit pricing for chains and regulated businesses.
              </p>

              {/* Button */}
              <motion.div whileTap={BUTTON_PRESS}>
                <a
                  href="#contact"
                  className="pressable w-full inline-flex items-center justify-center rounded-full border-[1.5px] border-[#141514] bg-transparent py-3.5 text-sm font-bold text-[#141514] transition-colors hover:bg-[#141514] hover:text-white mb-8"
                >
                  Talk to sales
                </a>
              </motion.div>

              {/* Features List */}
              <ul className="space-y-3.5 text-sm text-[#444544]">
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#0F5132] shrink-0 mt-0.5" />
                  <span>Everything in Business</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#0F5132] shrink-0 mt-0.5" />
                  <span>Can run fully without internet</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#0F5132] shrink-0 mt-0.5" />
                  <span>Your own device and offline limits</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#0F5132] shrink-0 mt-0.5" />
                  <span>Personal setup help and support</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#0F5132] shrink-0 mt-0.5" />
                  <span>Agreed backup and record-keeping terms</span>
                </li>
              </ul>
            </div>
          </motion.div>

        </motion.div>

        {/* Pricing Footnote */}
        <div className="max-w-3xl">
          <p className="text-xs sm:text-sm text-[#6B726C] leading-relaxed">
            Prices only change at renewal, and we&apos;ll tell you first. If a payment
            fails, your data, cash sales and downloads stay open. Card details are
            handled by Paystack, never stored by Shikaly.
          </p>
        </div>
      </div>
    </section>
  );
}
