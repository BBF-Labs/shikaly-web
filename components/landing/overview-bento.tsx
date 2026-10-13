"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Wifi,
  Smartphone,
  Package,
  Handshake,
  FileSpreadsheet,
  Lock,
  BarChart3,
} from "lucide-react";
import { EASINGS } from "@/lib/motion";

export function OverviewBento() {
  const shouldReduceMotion = useReducedMotion();

  const cardVariants = {
    hidden: {
      opacity: 0,
      transform: shouldReduceMotion ? "translateY(0)" : "translateY(18px)",
    },
    visible: {
      opacity: 1,
      transform: "translateY(0)",
      transition: {
        duration: 0.45,
        ease: EASINGS.easeOut,
      },
    },
  };

  const hoverEffect = shouldReduceMotion
    ? {}
    : { transform: "translateY(-3px)" };

  return (
    <section className="py-20 sm:py-28 bg-[#FAF7F2]">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        {/* Value Headline */}
        <motion.div
          initial={{ opacity: 0, transform: shouldReduceMotion ? "translateY(0)" : "translateY(16px)" }}
          whileInView={{ opacity: 1, transform: "translateY(0)" }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, ease: EASINGS.easeOut }}
          className="text-center max-w-3xl mx-auto mb-20 sm:mb-24"
        >
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#141514] leading-[1.12]">
            Running a business isn&apos;t the hard part.
            <br />
            <span className="text-[#EA580C]">
              Keeping track of everything is.
            </span>
          </h2>
          <p className="mt-5 text-base sm:text-lg text-[#555655] leading-relaxed max-w-2xl mx-auto">
            Missing cash, expired stock, messy WhatsApp DMs, or a sale lost when the network died.
            Shikaly takes care of the boring stuff so you can focus on your
            customers.
          </p>
        </motion.div>

        {/* Section Header: WHAT YOU GET */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.4 }}
          className="mb-8"
        >
          <div className="text-xs sm:text-[13px] font-extrabold uppercase tracking-wider text-[#EA580C] mb-2">
            ✦ What you get
          </div>
          <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#141514]">
            Everything your shop or side-hustle needs, in one place.
          </h3>
        </motion.div>

        {/* 7 Bento Cards Grid */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                staggerChildren: shouldReduceMotion ? 0 : 0.06,
              },
            },
          }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {/* Card 01 - Large Dark Offline Card (spans 2 cols on lg) */}
          <motion.div
            variants={cardVariants}
            whileHover={hoverEffect}
            transition={{ duration: 0.2, ease: EASINGS.easeOut }}
            className="lg:col-span-2 rounded-3xl bg-[#161716] text-white p-8 sm:p-10 flex flex-col justify-between shadow-sm cursor-default"
          >
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#EA580C] mb-8">
              <span>01</span>
              <Wifi className="w-4 h-4 text-[#EA580C]" />
            </div>
            <div>
              <h4 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mb-3">
                Keep selling when the internet goes off.
              </h4>
              <p className="text-base text-gray-300 leading-relaxed max-w-xl">
                Your till keeps working with no network. Once you&apos;re back
                online, every sale is saved exactly once. Nothing lost, nothing
                counted twice.
              </p>
            </div>
          </motion.div>

          {/* Card 02 - Peach Card */}
          <motion.div
            variants={cardVariants}
            whileHover={hoverEffect}
            transition={{ duration: 0.2, ease: EASINGS.easeOut }}
            className="rounded-3xl bg-[#FDE7D1] p-8 sm:p-9 flex flex-col justify-between shadow-sm cursor-default"
          >
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#EA580C] mb-8">
              <span>02</span>
              <Smartphone className="w-4 h-4 text-[#EA580C]" />
            </div>
            <div>
              <h4 className="text-xl sm:text-2xl font-extrabold text-[#141514] tracking-tight mb-3">
                Get paid by MoMo, cards &amp; chat links.
              </h4>
              <p className="text-sm sm:text-base text-[#444544] leading-relaxed">
                Ring sales at the till or drop instant payment links in WhatsApp DMs and Snapchat stories.
              </p>
            </div>
          </motion.div>

          {/* Card 03 - White Card */}
          <motion.div
            variants={cardVariants}
            whileHover={hoverEffect}
            transition={{ duration: 0.2, ease: EASINGS.easeOut }}
            className="rounded-3xl bg-white p-8 sm:p-9 flex flex-col justify-between shadow-sm border border-black/5 cursor-default"
          >
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#EA580C] mb-8">
              <span>03</span>
              <Package className="w-4 h-4 text-[#EA580C]" />
            </div>
            <div>
              <h4 className="text-xl sm:text-2xl font-extrabold text-[#141514] tracking-tight mb-3">
                Always know what&apos;s on your shelves.
              </h4>
              <p className="text-sm sm:text-base text-[#555655] leading-relaxed">
                Get a nudge before things run out or expire, in every branch.
              </p>
            </div>
          </motion.div>

          {/* Card 04 - Mint Card */}
          <motion.div
            variants={cardVariants}
            whileHover={hoverEffect}
            transition={{ duration: 0.2, ease: EASINGS.easeOut }}
            className="rounded-3xl bg-[#DDF5EB] p-8 sm:p-9 flex flex-col justify-between shadow-sm cursor-default"
          >
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#0D6832] mb-8">
              <span className="text-[#EA580C]">04</span>
              <Handshake className="w-4 h-4 text-[#0D6832]" />
            </div>
            <div>
              <h4 className="text-xl sm:text-2xl font-extrabold text-[#141514] tracking-tight mb-3">
                Big changes need a second okay.
              </h4>
              <p className="text-sm sm:text-base text-[#444544] leading-relaxed">
                Refunds and price changes wait for a manager to approve, so no surprises.
              </p>
            </div>
          </motion.div>

          {/* Card 05 - White Card */}
          <motion.div
            variants={cardVariants}
            whileHover={hoverEffect}
            transition={{ duration: 0.2, ease: EASINGS.easeOut }}
            className="rounded-3xl bg-white p-8 sm:p-9 flex flex-col justify-between shadow-sm border border-black/5 cursor-default"
          >
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#EA580C] mb-8">
              <span>05</span>
              <FileSpreadsheet className="w-4 h-4 text-[#EA580C]" />
            </div>
            <div>
              <h4 className="text-xl sm:text-2xl font-extrabold text-[#141514] tracking-tight mb-3">
                A money record nobody can erase.
              </h4>
              <p className="text-sm sm:text-base text-[#555655] leading-relaxed">
                Every cedi in and out is written down for good. Easy to check at day&apos;s end.
              </p>
            </div>
          </motion.div>

          {/* Card 06 - Lavender Card */}
          <motion.div
            variants={cardVariants}
            whileHover={hoverEffect}
            transition={{ duration: 0.2, ease: EASINGS.easeOut }}
            className="rounded-3xl bg-[#E8EEFF] p-8 sm:p-9 flex flex-col justify-between shadow-sm cursor-default"
          >
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#2563EB] mb-8">
              <span className="text-[#EA580C]">06</span>
              <Lock className="w-4 h-4 text-[#2563EB]" />
            </div>
            <div>
              <h4 className="text-xl sm:text-2xl font-extrabold text-[#141514] tracking-tight mb-3">
                Safe sign-in for your staff.
              </h4>
              <p className="text-sm sm:text-base text-[#444544] leading-relaxed">
                Each cashier gets their own PIN, and you choose who can see what.
              </p>
            </div>
          </motion.div>

          {/* Card 07 - White Card (Spans 2 cols on lg) */}
          <motion.div
            variants={cardVariants}
            whileHover={hoverEffect}
            transition={{ duration: 0.2, ease: EASINGS.easeOut }}
            className="lg:col-span-2 rounded-3xl bg-white p-8 sm:p-9 flex flex-col justify-between shadow-sm border border-black/5 cursor-default"
          >
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#EA580C] mb-8">
              <span>07</span>
              <BarChart3 className="w-4 h-4 text-[#EA580C]" />
            </div>
            <div>
              <h4 className="text-xl sm:text-2xl font-extrabold text-[#141514] tracking-tight mb-3">
                Simple reports you&apos;ll actually read.
              </h4>
              <p className="text-sm sm:text-base text-[#555655] leading-relaxed max-w-xl">
                See your best sellers, stock and staff at a glance.
              </p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
