"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  WifiOff,
  ShieldCheck,
  Printer,
  RefreshCw,
  ArrowRight,
} from "lucide-react";
import { EASINGS, BUTTON_PRESS, IMAGES } from "@/lib";

export function OfflineRealitySection() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="relative overflow-hidden bg-[#121312] text-white py-20 sm:py-28 border-y border-white/10">
      {/* Ambient background glows */}
      <div
        className="pointer-events-none absolute -top-32 -left-32 h-120 w-120 rounded-full bg-[#EA580C]/15 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-32 -right-32 h-120 w-120 rounded-full bg-[#10B981]/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="mx-auto max-w-7xl px-6 lg:px-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Narrative & Problem Statement */}
          <motion.div
            initial={{
              opacity: 0,
              transform: shouldReduceMotion
                ? "translateY(0)"
                : "translateY(18px)",
            }}
            whileInView={{ opacity: 1, transform: "translateY(0)" }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, ease: EASINGS.easeOut }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-black uppercase tracking-wider text-[#EA580C] border border-[#EA580C]/20">
              <WifiOff className="w-3.5 h-3.5" />
              <span>The Reality of Selling in Ghana</span>
            </div>

            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]">
              Lights go off.
              <br />
              Internet drops.
              <br />
              <span className="text-[#EA580C]">Your shop keeps ringing.</span>
            </h2>

            <p className="text-base sm:text-lg text-gray-300 leading-relaxed font-normal">
              Every shopkeeper in Accra, Kumasi and Takoradi knows the sinking
              feeling: network cuts out at 5:30 PM peak rush, customers start
              leaving, and cashiers scramble for pen and scrap paper that gets
              lost by morning.
            </p>

            {/* 3 Pillars */}
            <div className="space-y-4 pt-2">
              <div className="flex items-start gap-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#EA580C]">
                  <WifiOff className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white">
                    Genuine Offline Engine
                  </h4>
                  <p className="text-sm text-gray-400 leading-relaxed">
                    Scans barcodes, looks up product prices, and calculates
                    change locally inside your browser cache. Zero internet
                    required.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#10B981]">
                  <Printer className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white">
                    Instant Thermal Receipts
                  </h4>
                  <p className="text-sm text-gray-400 leading-relaxed">
                    Direct ESC/POS Bluetooth and USB printing kicks your cash
                    drawer and prints paper slips without waiting on cloud
                    servers.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#2563EB]">
                  <RefreshCw className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white">
                    Cryptographic Auto-Reconciliation
                  </h4>
                  <p className="text-sm text-gray-400 leading-relaxed">
                    When cellular data or Wi-Fi reconnects, all pending orders
                    sync to your cloud ledger sequentially. Never counted twice.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <motion.div whileTap={BUTTON_PRESS} className="inline-block">
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-2 rounded-full bg-[#EA580C] px-8 py-3.5 text-sm sm:text-base font-bold text-white shadow-lg shadow-[#EA580C]/25 transition-colors hover:bg-[#D04A08]"
                >
                  <span>Experience offline selling</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </motion.div>
            </div>
          </motion.div>

          {/* Right Column: High-Res Store Photography with Floating Interactive Badges */}
          <motion.div
            initial={{
              opacity: 0,
              transform: shouldReduceMotion ? "scale(1)" : "scale(0.96)",
            }}
            whileInView={{ opacity: 1, transform: "scale(1)" }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.55, ease: EASINGS.easeOut }}
            className="lg:col-span-6 relative"
          >
            <div className="relative rounded-[32px] overflow-hidden border border-white/15 shadow-2xl bg-black/40 card-sheen-dark group">
              <div className="relative h-80 sm:h-96 lg:h-112 w-full">
                <Image
                  src={IMAGES.SUPERMARKET_COUNTER}
                  alt="Modern Ghanaian retail till operating smoothly with Shikaly POS"
                  fill
                  className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, 50vw"
                  priority
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/30 to-transparent" />
              </div>

              {/* Floating Status Pill: Top Right */}
              <div className="absolute top-5 right-5 rounded-full bg-black/75 backdrop-blur-md px-4 py-1.5 border border-white/15 flex items-center gap-2 text-xs font-bold text-white shadow-lg">
                <span className="flex h-2 w-2 rounded-full bg-[#EA580C] animate-pulse" />
                <span>Offline Mode Active</span>
              </div>

              {/* Bottom Card Content Overlay */}
              <div className="absolute bottom-5 left-5 right-5 p-5 rounded-2xl bg-black/75 backdrop-blur-xl border border-white/10 space-y-2">
                <div className="flex items-center justify-between text-xs font-extrabold text-[#10B981]">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Airport Residential Mart · Register #5</span>
                  </span>
                  <span className="text-white/80 tabular-nums">
                    GH₵ 3,420.00 Saved
                  </span>
                </div>
                <div className="text-xs text-gray-300">
                  12 offline transactions recorded during network blackout.
                  Queued for background cloud sweep.
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
