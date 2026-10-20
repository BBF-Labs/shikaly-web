"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { EASINGS, BUTTON_PRESS } from "@/lib";

export function HowItWorks() {
  const shouldReduceMotion = useReducedMotion();

  const stepCardVariants = {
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

  const steps = [
    {
      num: "1",
      title: "Add your shop or social catalog",
      description:
        "Scan barcodes, upload inventory, or snap items from your phone in under 2 minutes.",
    },
    {
      num: "2",
      title: "Invite staff or sell solo",
      description:
        "Give cashiers a PIN, or manage sales solo from your mobile phone with complete control.",
    },
    {
      num: "3",
      title: "Start selling anywhere",
      description:
        "Ring up counter sales, drop MoMo checkout links on WhatsApp & Snapchat, and watch revenue land live.",
    },
  ];

  return (
    <section className="py-20 md:py-28 bg-[#FAF7F2] text-[#141514]">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        {/* Section Header */}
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
          className="max-w-3xl mb-14"
        >
          <div className="text-[13px] font-bold tracking-[0.12em] uppercase text-[#0F5132] mb-4">
            How It Works
          </div>
          <h3 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#141514]">
            Set up once. Shikaly does the rest.
          </h3>
        </motion.div>

        {/* 3 Steps Cards — with emerald circle number badges */}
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
          className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-20"
        >
          {steps.map((step) => (
            <motion.div
              key={step.num}
              variants={stepCardVariants}
              whileHover={
                shouldReduceMotion ? {} : { transform: "translateY(-2px)" }
              }
              transition={{ duration: 0.16, ease: EASINGS.easeOut }}
              className="rounded-[28px] bg-[#F3EDE4] p-7 flex flex-col gap-5 cursor-default"
            >
              {/* Emerald circle number badge */}
              <div className="size-12 rounded-full bg-[#0F5132] text-2xl font-extrabold text-white flex items-center justify-center">
                {step.num}
              </div>
              <div>
                <h4 className="text-xl font-extrabold text-[#141514] tracking-tight mb-2">
                  {step.title}
                </h4>
                <p className="text-sm text-[#444544] leading-relaxed">
                  {step.description}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Big Deep Forest CTA Banner */}
        <motion.div
          initial={{
            opacity: 0,
            transform: shouldReduceMotion ? "scale(1)" : "scale(0.97)",
          }}
          whileInView={{ opacity: 1, transform: "scale(1)" }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, ease: EASINGS.easeOut }}
          className="relative overflow-hidden rounded-[32px] bg-[#0B3A24] p-10 sm:p-14 lg:p-16 text-center text-[#FAF7F2]"
        >
          <div className="max-w-2xl mx-auto space-y-4">
            <h3 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
              Bring your shop or side-hustle onto Shikaly
            </h3>
            <p className="text-base text-[#FAF7F2]/70 leading-relaxed">
              Start on the free pilot plan — perfect for students, social
              sellers and growing retail shops.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
              <motion.div whileTap={BUTTON_PRESS}>
                <Link
                  href="/signup"
                  className="pressable inline-flex items-center justify-center gap-2 rounded-full bg-[#EA580C] px-8 min-h-13.5 text-base font-bold text-white transition-colors hover:bg-[#D04A08]"
                >
                  <span>Start free pilot</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </motion.div>
              <motion.div whileTap={BUTTON_PRESS}>
                <a
                  href="#contact"
                  className="pressable inline-flex items-center justify-center rounded-full border border-white/40 bg-transparent px-8 min-h-13.5 text-base font-bold text-white transition-colors hover:bg-white/10"
                >
                  Talk to sales
                </a>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
