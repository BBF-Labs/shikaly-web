"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { EASINGS, BUTTON_PRESS, IMAGES } from "@/lib";

export function HeroicCTA() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="bg-[#FAF7F2] py-12 md:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-12">
        <motion.div
          initial={{
            opacity: 0,
            transform: shouldReduceMotion
              ? "translateY(0)"
              : "translateY(16px)",
          }}
          whileInView={{ opacity: 1, transform: "translateY(0)" }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.5, ease: EASINGS.easeOut }}
          className="relative isolate flex min-h-110 items-end overflow-hidden rounded-[36px] bg-[#0B3A24] md:min-h-125 md:rounded-[44px] ring-1 ring-black/10"
        >
          {/* Background photograph of Ghanaian entrepreneurs */}
          <Image
            src={IMAGES.CTA_BANNER}
            alt="Ghanaian entrepreneurs planning their business"
            fill
            className="absolute inset-0 -z-10 size-full object-cover"
            sizes="(max-width: 1240px) 100vw, 1240px"
            priority
          />

          {/* Left Dark Gradient Overlay using Shikaly Deep Forest for optimal readability */}
          <div className="absolute inset-0 -z-10 bg-linear-to-t from-[#0B3A24]/95 via-[#0B3A24]/80 to-transparent sm:bg-linear-to-r sm:from-[#0B3A24]/95 sm:via-[#0B3A24]/80 sm:to-transparent" />

          {/* Banner Content Container */}
          <div className="flex max-w-165 flex-col gap-6 p-8 text-[#FAF7F2] md:p-14">
            <h2 className="font-extrabold tracking-tight text-balance text-[34px] leading-[1.02] sm:text-5xl lg:text-[56px] text-white">
              Built for how you sell.
            </h2>
            <p className="text-base sm:text-lg text-white/80 leading-relaxed max-w-xl">
              Set up your till in minutes with zero card needed. Keep ringing up
              sales when the network drops, track your stock, and collect MoMo
              directly into your wallet.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <motion.div whileTap={BUTTON_PRESS}>
                <Link
                  href="/signup"
                  className="inline-flex min-h-13.5 items-center justify-center gap-2.5 rounded-full bg-[#EA580C] px-7 text-base font-bold text-white transition hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-10px_rgb(234_88_12/0.8)]"
                >
                  <span>Start selling free</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </motion.div>
              <motion.div whileTap={BUTTON_PRESS}>
                <a
                  href="#pricing"
                  className="inline-flex min-h-13.5 items-center justify-center rounded-full border-[1.5px] border-[#FAF7F2] px-7 text-base font-bold text-[#FAF7F2] transition hover:-translate-y-0.5 hover:bg-white/10"
                >
                  See pricing
                </a>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
