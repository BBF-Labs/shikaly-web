"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { usePublicPricingQuery } from "@/hooks/use-subscriptions";
import { EASINGS, BUTTON_PRESS, formatPercent } from "@/lib";

export function PricingCalculator() {
  const [monthlyTurnover, setMonthlyTurnover] = useState(25000);
  const shouldReduceMotion = useReducedMotion();

  // Calculations: the fee comes from the backend (payment provider processing plus the platform fee).
  const feeBp = usePublicPricingQuery().data?.fees.total_bp ?? 0;
  const estimatedProcessingFee = Math.round((monthlyTurnover * feeBp) / 10000);
  const netEarnings = monthlyTurnover - estimatedProcessingFee;

  return (
    <section
      id="calculator"
      className="scroll-mt-24 py-20 md:py-28 bg-[#FAF7F2] text-[#141514]"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Column: Headline + Slider */}
          <div className="lg:col-span-7 space-y-6">
            <motion.div
              initial={{
                opacity: 0,
                transform: shouldReduceMotion
                  ? "translateY(0)"
                  : "translateY(14px)",
              }}
              whileInView={{ opacity: 1, transform: "translateY(0)" }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, ease: EASINGS.easeOut }}
              className="space-y-4"
            >
              <div className="text-[13px] font-bold tracking-[0.12em] uppercase text-[#0F5132]">
                Transparent Fee Math
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.05] text-[#141514]">
                Keep more of every cedi you make.
              </h2>

              <p className="text-base text-[#6B726C] leading-relaxed max-w-lg">
                No hidden hardware charges, no setup lockouts. See what you take
                home every month with direct bank and MoMo payouts.
              </p>
            </motion.div>

            {/* Slider Control */}
            <div className="pt-4 space-y-3">
              <div className="flex items-center justify-between text-sm font-bold">
                <span className="text-[#6B726C]">
                  Monthly sales (counter + social links):
                </span>
                <span className="text-2xl font-extrabold text-[#EA580C] tabular-nums">
                  GH₵ {monthlyTurnover.toLocaleString()}
                </span>
              </div>

              <input
                type="range"
                min={1000}
                max={200000}
                step={1000}
                value={monthlyTurnover}
                onChange={(e) => setMonthlyTurnover(Number(e.target.value))}
                className="w-full h-2.5 bg-[#E5DFD3] rounded-lg appearance-none cursor-pointer accent-[#EA580C]"
              />

              <div className="flex justify-between text-[11px] text-[#6B726C]/60 font-semibold">
                <span>GH₵ 1,000 / mo</span>
                <span>GH₵ 100,000 / mo</span>
                <span>GH₵ 200,000 / mo</span>
              </div>
            </div>
          </div>

          {/* Right Column: Breakdown Card — deep forest raised surface */}
          <motion.div
            initial={{
              opacity: 0,
              transform: shouldReduceMotion
                ? "translateY(0)"
                : "translateY(16px)",
            }}
            whileInView={{ opacity: 1, transform: "translateY(0)" }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, ease: EASINGS.easeOut }}
            className="lg:col-span-5"
          >
            <div className="rounded-[28px] bg-[#0B3A24] ring-1 ring-white/10 p-6 sm:p-7 space-y-5 text-[#FAF7F2]">
              <div className="text-[13px] font-bold tracking-[0.12em] uppercase text-[#EA580C]">
                Monthly Breakdown
              </div>

              <div className="space-y-3 pb-4 border-b border-white/10 text-sm">
                <div className="flex justify-between text-[#FAF7F2]/70">
                  <span>Monthly sales volume</span>
                  <span className="font-bold text-[#FAF7F2] tabular-nums">
                    GH₵ {monthlyTurnover.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-[#FAF7F2]/70">
                  <span>
                    Estimated MoMo &amp; card payment fees (~
                    {formatPercent(feeBp / 100)})
                  </span>
                  <span className="font-bold text-[#FAF7F2]/50 tabular-nums">
                    − GH₵ {estimatedProcessingFee.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-emerald-400">
                    Shikaly Pilot Software Cost
                  </span>
                  <span className="font-extrabold text-emerald-400">
                    GH₵ 0 (Free)
                  </span>
                </div>
              </div>

              {/* Net Take-Home Highlight */}
              <div>
                <div className="text-xs text-[#FAF7F2]/40 font-semibold">
                  Net cash landing in your bank / MoMo:
                </div>
                <div className="text-3xl font-extrabold text-[#FAF7F2] tracking-tight tabular-nums mt-1">
                  GH₵ {netEarnings.toLocaleString()}
                </div>
                <div className="text-[11px] text-emerald-400 font-semibold mt-1">
                  ✓ Next-day settlement · Zero cash held by Shikaly
                </div>
              </div>

              {/* CTA Button */}
              <motion.div whileTap={BUTTON_PRESS}>
                <Link
                  href="/signup"
                  className="pressable w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#EA580C] min-h-13 text-sm font-bold text-white hover:bg-[#D04A08] transition-colors"
                >
                  <span>Start free pilot plan</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
