"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Share2, ArrowRight, ShieldCheck } from "lucide-react";
import { EASINGS, BUTTON_PRESS, IMAGES } from "@/lib";

export function SocialCommerceSection() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="relative overflow-hidden bg-[#144A3C] text-white py-20 sm:py-28">
      {/* Ambient background glows */}
      <div
        className="pointer-events-none absolute -top-32 -right-32 h-130 w-130 rounded-full bg-[#FDE7D1]/15 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-32 -left-32 h-120 w-120 rounded-full bg-[#10B981]/20 blur-3xl"
        aria-hidden="true"
      />

      <div className="mx-auto max-w-7xl px-6 lg:px-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Authentic Campus Student Entrepreneur Photography */}
          <motion.div
            initial={{
              opacity: 0,
              transform: shouldReduceMotion ? "scale(1)" : "scale(0.96)",
            }}
            whileInView={{ opacity: 1, transform: "scale(1)" }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.55, ease: EASINGS.easeOut }}
            className="lg:col-span-6 relative order-2 lg:order-1"
          >
            <div className="relative rounded-[32px] overflow-hidden border border-white/20 shadow-2xl bg-black/30 group">
              <div className="relative h-85 sm:h-100 lg:h-120 w-full">
                <Image
                  src={IMAGES.STUDENT_SELLER}
                  alt="Ghanaian student entrepreneur managing thrift apparel and campus orders via Shikaly"
                  fill
                  className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent" />
              </div>

              {/* Floating Story Drop Pill: Top Left */}
              <div className="absolute top-5 left-5 rounded-full bg-white/95 backdrop-blur-md px-4 py-1.5 shadow-lg flex items-center gap-2 text-xs font-black text-[#141514]">
                <Share2 className="w-3.5 h-3.5 text-[#EA580C]" />
                <span>Snapchat Story Drop · Paid GH₵ 280</span>
              </div>

              {/* Bottom Card Content Overlay */}
              <div className="absolute bottom-5 left-5 right-5 p-5 rounded-2xl bg-white/95 text-[#141514] backdrop-blur-xl shadow-xl space-y-2">
                <div className="flex items-center justify-between text-xs font-extrabold text-[#0D6832]">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    <span>MoMo Verified · Abena&apos;s Campus Collections</span>
                  </span>
                  <span className="bg-[#DDF5EB] px-2.5 py-0.5 rounded-full text-[11px]">
                    Rider Waybill Ready
                  </span>
                </div>
                <div className="text-xs text-[#555655] font-medium">
                  Delivery to: Volta Hall Room 214, Legon. Customer paid without
                  sharing phone numbers.
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Copy & Value Proposition */}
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
            className="lg:col-span-6 space-y-6 order-1 lg:order-2"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-black uppercase tracking-wider text-[#FDE7D1] border border-[#FDE7D1]/20">
              <Share2 className="w-3.5 h-3.5" />
              <span>Campus &amp; Social Commerce</span>
            </div>

            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]">
              Selling on WhatsApp?
              <br />
              <span className="text-[#FDE7D1]">Stop losing orders in DMs.</span>
            </h2>

            <p className="text-base sm:text-lg text-white/85 leading-relaxed font-normal">
              Every &ldquo;Please send your MoMo number and wait for me to
              confirm SMS&rdquo; is a buyer who might get distracted or drop
              off.
              <br className="hidden sm:inline" />
              With Shikaly, drop one simple payment link into your WhatsApp
              status, Snapchat story, or TikTok bio. Buyers approve MoMo on
              their screen, your money lands safely, and instant receipts go
              directly to your dispatch rider.
            </p>

            {/* Checklist */}
            <div className="space-y-3.5 pt-2">
              <div className="flex items-start gap-3">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FDE7D1] text-[#9A3412] mt-0.5 font-bold text-xs">
                  ✓
                </span>
                <span className="text-sm sm:text-base text-white/90 font-semibold">
                  Zero shop rent or expensive till machines — manage sales right
                  from your phone
                </span>
              </div>

              <div className="flex items-start gap-3">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FDE7D1] text-[#9A3412] mt-0.5 font-bold text-xs">
                  ✓
                </span>
                <span className="text-sm sm:text-base text-white/90 font-semibold">
                  Privacy first: buyers pay securely without you handing out
                  your personal phone number
                </span>
              </div>

              <div className="flex items-start gap-3">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FDE7D1] text-[#9A3412] mt-0.5 font-bold text-xs">
                  ✓
                </span>
                <span className="text-sm sm:text-base text-white/90 font-semibold">
                  Automated delivery waybills with hostel rooms or house
                  directions for dispatch riders
                </span>
              </div>
            </div>

            <div className="pt-3 flex flex-wrap items-center gap-4">
              <motion.div whileTap={BUTTON_PRESS}>
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-2 rounded-full bg-[#EA580C] px-8 py-3.5 text-sm sm:text-base font-bold text-white shadow-lg shadow-[#EA580C]/25 transition-colors hover:bg-[#D04A08]"
                >
                  <span>Start free pilot (No card required)</span>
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
