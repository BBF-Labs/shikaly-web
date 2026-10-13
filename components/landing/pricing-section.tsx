"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Sprout, Rocket, Building2, Check } from "lucide-react";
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
    <section id="pricing" className="scroll-mt-24 py-20 sm:py-28 bg-[#FAF7F2]">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, transform: shouldReduceMotion ? "translateY(0)" : "translateY(14px)" }}
          whileInView={{ opacity: 1, transform: "translateY(0)" }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.5, ease: EASINGS.easeOut }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <div className="text-xs sm:text-[13px] font-extrabold uppercase tracking-wider text-[#EA580C] mb-3">
            ✦ Pricing
          </div>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#141514] leading-[1.12]">
            Start free.{" "}
            <span className="text-[#EA580C]">Grow when you&apos;re ready.</span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#555655] leading-relaxed">
            Pay a flat monthly fee, a small fee per sale, or a mix of both.
          </p>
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
            className="rounded-3xl bg-white p-8 sm:p-10 shadow-sm border border-black/5 flex flex-col justify-between cursor-default"
          >
            <div>
              {/* Header */}
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#EA580C] mb-4">
                <Sprout className="w-4 h-4 text-[#EA580C]" />
                <span>Pilot</span>
              </div>

              {/* Price */}
              <div className="text-4xl sm:text-5xl font-extrabold text-[#141514] tracking-tight mb-2">
                Free
              </div>
              <p className="text-sm text-[#555655] mb-8">
                For students, solo creators, and shops just getting started.
              </p>

              {/* Button */}
              <motion.div whileTap={BUTTON_PRESS}>
                <Link
                  href="/signup"
                  className="w-full inline-flex items-center justify-center rounded-full border border-[#141514] bg-transparent py-3.5 text-sm font-bold text-[#141514] hover:bg-black/5 transition-colors mb-8 shadow-sm"
                >
                  Start free pilot
                </Link>
              </motion.div>

              {/* Features List */}
              <ul className="space-y-3.5 text-sm text-[#444544]">
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#141514] shrink-0 mt-0.5" />
                  <span>Sell at counter or share links on WhatsApp &amp; Snapchat</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#141514] shrink-0 mt-0.5" />
                  <span>Accept MoMo &amp; cards with zero monthly software fee</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#141514] shrink-0 mt-0.5" />
                  <span>Great for campus hustles, thrift drops &amp; single tills</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#141514] shrink-0 mt-0.5" />
                  <span>1 phone or offline counter device</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#141514] shrink-0 mt-0.5" />
                  <span>Instant receipts for dispatch riders &amp; customers</span>
                </li>
              </ul>
            </div>
          </motion.div>

          {/* 2. BUSINESS Card (Featured Dark Card) */}
          <motion.div
            variants={cardVariants}
            whileHover={shouldReduceMotion ? {} : { transform: "translateY(-5px)" }}
            transition={{ duration: 0.2, ease: EASINGS.easeOut }}
            className="rounded-3xl bg-[#181918] text-white p-8 sm:p-10 shadow-xl flex flex-col justify-between relative transform md:-translate-y-2 cursor-default"
          >
            <div>
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#EA580C]">
                  <Rocket className="w-4 h-4 text-[#EA580C]" />
                  <span>Business</span>
                </div>
                <span className="rounded-full bg-[#EA580C] px-3 py-1 text-[11px] font-extrabold text-white">
                  Most popular
                </span>
              </div>

              {/* Price */}
              <div className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight mb-2">
                Per branch
              </div>
              <p className="text-sm text-gray-400 mb-8">
                For growing businesses with staff and more than one shop.
              </p>

              {/* Button */}
              <motion.div whileTap={BUTTON_PRESS}>
                <Link
                  href="/signup"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#EA580C] py-3.5 text-sm font-bold text-white hover:bg-[#D04A08] transition-colors mb-8 shadow-sm"
                >
                  <span>Start 14-day trial</span>
                  <span>→</span>
                </Link>
              </motion.div>

              {/* Features List */}
              <ul className="space-y-3.5 text-sm text-gray-200">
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

          {/* 3. ENTERPRISE Card (Mint Green) */}
          <motion.div
            variants={cardVariants}
            whileHover={shouldReduceMotion ? {} : { transform: "translateY(-3px)" }}
            transition={{ duration: 0.2, ease: EASINGS.easeOut }}
            className="rounded-3xl bg-[#DDF5EB] p-8 sm:p-10 shadow-sm flex flex-col justify-between cursor-default"
          >
            <div>
              {/* Header */}
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0D6832] mb-4">
                <Building2 className="w-4 h-4 text-[#0D6832]" />
                <span>Enterprise</span>
              </div>

              {/* Price */}
              <div className="text-4xl sm:text-5xl font-extrabold text-[#141514] tracking-tight mb-2">
                Custom
              </div>
              <p className="text-sm text-[#444544] mb-8">
                Made-to-fit pricing for chains and regulated businesses.
              </p>

              {/* Button */}
              <motion.div whileTap={BUTTON_PRESS}>
                <a
                  href="#contact"
                  className="w-full inline-flex items-center justify-center rounded-full bg-[#144A3C] py-3.5 text-sm font-bold text-white hover:bg-[#0E352B] transition-colors mb-8 shadow-sm"
                >
                  Talk to sales
                </a>
              </motion.div>

              {/* Features List */}
              <ul className="space-y-3.5 text-sm text-[#22332A]">
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#0D6832] shrink-0 mt-0.5" />
                  <span>Everything in Business</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#0D6832] shrink-0 mt-0.5" />
                  <span>Can run fully without internet</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#0D6832] shrink-0 mt-0.5" />
                  <span>Your own device and offline limits</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#0D6832] shrink-0 mt-0.5" />
                  <span>Personal setup help and support</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#0D6832] shrink-0 mt-0.5" />
                  <span>Agreed backup and record-keeping terms</span>
                </li>
              </ul>
            </div>
          </motion.div>

        </motion.div>

        {/* Pricing Footnote */}
        <div className="text-center max-w-3xl mx-auto mb-8">
          <p className="text-xs sm:text-sm text-[#666766] leading-relaxed">
            Prices only change at renewal, and we&apos;ll tell you first. If a payment
            fails, your data, cash sales and downloads stay open. Card details are
            handled by Paystack, never stored by Shikaly.
          </p>
        </div>
      </div>
    </section>
  );
}
