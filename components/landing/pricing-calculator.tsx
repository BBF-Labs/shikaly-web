"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Calculator, Check, ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import { EASINGS, BUTTON_PRESS } from "@/lib/motion";

export function PricingCalculator() {
  const [monthlyTurnover, setMonthlyTurnover] = useState(25000);
  const shouldReduceMotion = useReducedMotion();

  // Calculations
  const momoProcessingRate = 0.0195; // 1.95% standard MoMo processing
  const estimatedProcessingFee = Math.round(monthlyTurnover * momoProcessingRate);
  const netEarnings = monthlyTurnover - estimatedProcessingFee;
  const legacyPosCost = 12500; // Legacy hardware POS initial cost

  return (
    <section id="calculator" className="scroll-mt-24 py-20 sm:py-28 bg-[#FAF7F2] border-t border-black/5">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <div className="mx-auto max-w-5xl rounded-[36px] bg-[#141514] text-white p-8 sm:p-12 lg:p-14 card-sheen-dark relative overflow-hidden">
          {/* Subtle warm glow in dark card */}
          <div
            className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-[#EA580C]/20 blur-3xl"
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center relative z-10">
            {/* Left Column: Interactive Slider */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-black uppercase tracking-wider text-[#EA580C]">
                <Calculator className="w-3.5 h-3.5" />
                <span>Transparent Fee Math</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.12]">
                Keep more of every cedi you make.
              </h2>

              <p className="text-sm sm:text-base text-gray-300 leading-relaxed max-w-lg">
                No hidden hardware charges, no setup lockouts. See what you take home
                every month with direct bank and MoMo payouts.
              </p>

              {/* Slider Control */}
              <div className="pt-4 space-y-3">
                <div className="flex items-center justify-between text-xs sm:text-sm font-bold">
                  <span className="text-gray-400">Monthly sales (counter + social links):</span>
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
                  className="w-full h-2.5 bg-white/20 rounded-lg appearance-none cursor-pointer accent-[#EA580C]"
                />

                <div className="flex justify-between text-[11px] text-gray-500 font-semibold">
                  <span>GH₵ 1,000 / mo</span>
                  <span>GH₵ 100,000 / mo</span>
                  <span>GH₵ 200,000 / mo</span>
                </div>
              </div>
            </div>

            {/* Right Column: Calculated Breakdown Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl bg-white/5 border border-white/10 p-6 sm:p-7 space-y-5 backdrop-blur-sm">
                <div className="text-xs font-black uppercase tracking-widest text-[#EA580C] flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Monthly Breakdown</span>
                </div>

                <div className="space-y-3 pb-3 border-b border-white/10 text-xs sm:text-sm">
                  <div className="flex justify-between text-gray-300">
                    <span>Monthly sales volume</span>
                    <span className="font-bold text-white tabular-nums">
                      GH₵ {monthlyTurnover.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span>Estimated MoMo & card processing (~1.95%)</span>
                    <span className="font-bold text-gray-400 tabular-nums">
                      - GH₵ {estimatedProcessingFee.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#0D6832]">
                    <span className="text-emerald-400">Shikaly Pilot Software Cost</span>
                    <span className="font-black text-emerald-400">GH₵ 0 (Free)</span>
                  </div>
                </div>

                {/* Net Take-Home Highlight */}
                <div>
                  <div className="text-xs text-gray-400 font-semibold">
                    Net cash landing in your bank / MoMo:
                  </div>
                  <div className="text-3xl font-black text-white tracking-tight tabular-nums mt-1">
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
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#EA580C] py-3.5 text-sm font-bold text-white hover:bg-[#D04A08] transition-colors shadow-sm"
                  >
                    <span>Start free pilot plan</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
