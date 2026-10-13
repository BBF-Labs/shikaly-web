"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { EASINGS, BUTTON_PRESS } from "@/lib/motion";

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
      description: "Scan barcodes, upload inventory, or snap items from your phone in under 2 minutes.",
    },
    {
      num: "2",
      title: "Invite staff or sell solo",
      description: "Give cashiers a PIN, or manage sales solo from your mobile phone with complete control.",
    },
    {
      num: "3",
      title: "Start selling anywhere",
      description: "Ring up counter sales, drop MoMo checkout links on WhatsApp & Snapchat, and watch revenue land live.",
    },
  ];

  return (
    <section className="py-20 sm:py-28 bg-[#FAF7F2]">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, transform: shouldReduceMotion ? "translateY(0)" : "translateY(14px)" }}
          whileInView={{ opacity: 1, transform: "translateY(0)" }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.5, ease: EASINGS.easeOut }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <div className="text-xs sm:text-[13px] font-extrabold uppercase tracking-wider text-[#EA580C] mb-2">
            ✦ How it works
          </div>
          <h3 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#141514]">
            Set up once. Shikaly does the rest.
          </h3>
        </motion.div>

        {/* 3 Steps Cards */}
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
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20"
        >
          {steps.map((step) => (
            <motion.div
              key={step.num}
              variants={stepCardVariants}
              whileHover={shouldReduceMotion ? {} : { transform: "translateY(-2px)" }}
              transition={{ duration: 0.16, ease: EASINGS.easeOut }}
              className="rounded-3xl bg-white p-8 sm:p-10 shadow-sm border border-black/5 flex flex-col justify-between cursor-default"
            >
              <div className="text-4xl sm:text-5xl font-extrabold text-[#EA580C] mb-6">
                {step.num}
              </div>
              <div>
                <h4 className="text-xl font-extrabold text-[#141514] mb-2">
                  {step.title}
                </h4>
                <p className="text-sm text-[#555655] leading-relaxed">
                  {step.description}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Big Forest Green CTA Card */}
        <motion.div
          initial={{ opacity: 0, transform: shouldReduceMotion ? "scale(1)" : "scale(0.97)" }}
          whileInView={{ opacity: 1, transform: "scale(1)" }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, ease: EASINGS.easeOut }}
          className="relative overflow-hidden rounded-[32px] bg-[#144A3C] p-10 sm:p-14 lg:p-16 text-center text-white shadow-xl"
        >
          <div className="max-w-2xl mx-auto space-y-4">
            <h3 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
              Bring your shop or side-hustle onto Shikaly ✦
            </h3>
            <p className="text-sm sm:text-base text-white/80 leading-relaxed font-normal">
              Start on the free pilot plan — perfect for students, social sellers and growing retail shops.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
              <motion.div whileTap={BUTTON_PRESS}>
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#EA580C] px-8 py-3.5 text-sm sm:text-base font-bold text-white shadow-sm transition-colors hover:bg-[#D04A08]"
                >
                  <span>Start free pilot</span>
                  <span>→</span>
                </Link>
              </motion.div>
              <motion.div whileTap={BUTTON_PRESS}>
                <a
                  href="#contact"
                  className="inline-flex items-center justify-center rounded-full border border-white/70 bg-transparent px-8 py-3.5 text-sm sm:text-base font-bold text-white transition-colors hover:bg-white/10"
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
