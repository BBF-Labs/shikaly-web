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
import { EASINGS } from "@/lib";

/* ─── Transformation rows: Old pain → Shikaly solution ─── */
const transformations = [
  {
    pain: "Scribble every sale in a counter book",
    solution: "Tap-to-sell till that works with no internet",
  },
  {
    pain: "Chase buyers on WhatsApp for payment screenshots",
    solution: "Instant MoMo checkout link — paid in 10 seconds",
  },
  {
    pain: "Count stock by hand at midnight before delivery day",
    solution: "Real-time stock count across every branch, always",
  },
  {
    pain: "Give the cashier the price list and hope for the best",
    solution: "PIN login, role permissions, manager-only approvals",
  },
  {
    pain: "WhatsApp-group math to figure out how much you made",
    solution: "One dashboard with today's revenue, cash vs MoMo, profit",
  },
];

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
    <section className="bg-[#F3EDE4] text-[#141514]">
      {/* ─── Problem Transformation Matrix ─── */}
      <div className="py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          {/* Section Header */}
          <motion.div
            initial={{
              opacity: 0,
              transform: shouldReduceMotion
                ? "translateY(0)"
                : "translateY(16px)",
            }}
            whileInView={{ opacity: 1, transform: "translateY(0)" }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, ease: EASINGS.easeOut }}
            className="max-w-3xl mb-14"
          >
            <div className="text-[13px] font-bold tracking-[0.12em] uppercase text-[#0F5132] mb-4">
              The Problem
            </div>
            <h2 className="text-4xl sm:text-5xl lg:text-[56px] font-extrabold tracking-tight leading-[1.05] text-[#141514]">
              Selling in notebook chats is{" "}
              <span className="text-[#EA580C]">costing you money</span> every
              day.
            </h2>
          </motion.div>

          {/* 5 Direct Transformation Cards */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: {
                  staggerChildren: shouldReduceMotion ? 0 : 0.07,
                },
              },
            }}
            className="space-y-4"
          >
            {transformations.map((item, i) => (
              <motion.div
                key={i}
                variants={cardVariants}
                className="grid items-center gap-2 rounded-3xl p-5 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] bg-white ring-1 ring-[#E5DFD3]"
              >
                {/* Old pain with strikethrough */}
                <div className="text-[#6B726C] line-through decoration-[#DC2626]/60 text-base sm:text-lg leading-relaxed">
                  {item.pain}
                </div>

                {/* Arrow separator */}
                <div className="hidden sm:flex items-center justify-center text-2xl font-extrabold text-[#141514] px-4">
                  →
                </div>

                {/* Shikaly solution */}
                <div className="text-lg font-bold text-[#141514] leading-snug">
                  {item.solution}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* ─── "What You Get" Value Cards ─── */}
      <div className="py-20 md:py-28 bg-[#FAF7F2]">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          {/* Section Header */}
          <motion.div
            initial={{
              opacity: 0,
              transform: shouldReduceMotion
                ? "translateY(0)"
                : "translateY(16px)",
            }}
            whileInView={{ opacity: 1, transform: "translateY(0)" }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.4 }}
            className="mb-14"
          >
            <div className="text-[13px] font-bold tracking-[0.12em] uppercase text-[#0F5132] mb-4">
              What You Get
            </div>
            <h3 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#141514]">
              Everything your shop or side-hustle needs, in one place.
            </h3>
          </motion.div>

          {/* 7 Bento Cards Grid — Tactile physical cards with ring borders */}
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
              className="lg:col-span-2 rounded-3xl bg-[#0B3A24] text-[#FAF7F2] p-8 sm:p-10 flex flex-col justify-between ring-1 ring-white/10 cursor-default"
            >
              <div className="flex items-center gap-3 mb-8">
                <div className="size-11 rounded-2xl bg-[#EA580C] text-white flex items-center justify-center">
                  <Wifi className="w-5 h-5" />
                </div>
                <span className="text-sm font-extrabold text-[#EA580C]">
                  01
                </span>
              </div>
              <div>
                <h4 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-3">
                  Keep selling when the internet goes off.
                </h4>
                <p className="text-base text-[#FAF7F2]/70 leading-relaxed max-w-xl">
                  Your till keeps working with no network. Once you&apos;re back
                  online, every sale is saved exactly once. Nothing lost,
                  nothing counted twice.
                </p>
              </div>
            </motion.div>

            {/* Card 02 */}
            <motion.div
              variants={cardVariants}
              whileHover={hoverEffect}
              transition={{ duration: 0.2, ease: EASINGS.easeOut }}
              className="rounded-3xl bg-white p-8 sm:p-9 flex flex-col justify-between ring-1 ring-[#E5DFD3] cursor-default"
            >
              <div className="flex items-center gap-3 mb-8">
                <div className="size-11 rounded-2xl bg-[#EA580C] text-white flex items-center justify-center">
                  <Smartphone className="w-5 h-5" />
                </div>
                <span className="text-sm font-extrabold text-[#EA580C]">
                  02
                </span>
              </div>
              <div>
                <h4 className="text-xl sm:text-2xl font-extrabold text-[#141514] tracking-tight mb-3">
                  Get paid by MoMo, cards &amp; chat links.
                </h4>
                <p className="text-sm sm:text-base text-[#444544] leading-relaxed">
                  Ring sales at the till or drop instant payment links in
                  WhatsApp DMs and Snapchat stories.
                </p>
              </div>
            </motion.div>

            {/* Card 03 */}
            <motion.div
              variants={cardVariants}
              whileHover={hoverEffect}
              transition={{ duration: 0.2, ease: EASINGS.easeOut }}
              className="rounded-3xl bg-white p-8 sm:p-9 flex flex-col justify-between ring-1 ring-[#E5DFD3] cursor-default"
            >
              <div className="flex items-center gap-3 mb-8">
                <div className="size-11 rounded-2xl bg-[#EA580C] text-white flex items-center justify-center">
                  <Package className="w-5 h-5" />
                </div>
                <span className="text-sm font-extrabold text-[#EA580C]">
                  03
                </span>
              </div>
              <div>
                <h4 className="text-xl sm:text-2xl font-extrabold text-[#141514] tracking-tight mb-3">
                  Always know what&apos;s on your shelves.
                </h4>
                <p className="text-sm sm:text-base text-[#444544] leading-relaxed">
                  Get a nudge before things run out or expire, in every branch.
                </p>
              </div>
            </motion.div>

            {/* Card 04 */}
            <motion.div
              variants={cardVariants}
              whileHover={hoverEffect}
              transition={{ duration: 0.2, ease: EASINGS.easeOut }}
              className="rounded-3xl bg-white p-8 sm:p-9 flex flex-col justify-between ring-1 ring-[#E5DFD3] cursor-default"
            >
              <div className="flex items-center gap-3 mb-8">
                <div className="size-11 rounded-2xl bg-[#0F5132] text-white flex items-center justify-center">
                  <Handshake className="w-5 h-5" />
                </div>
                <span className="text-sm font-extrabold text-[#EA580C]">
                  04
                </span>
              </div>
              <div>
                <h4 className="text-xl sm:text-2xl font-extrabold text-[#141514] tracking-tight mb-3">
                  Big changes need a second okay.
                </h4>
                <p className="text-sm sm:text-base text-[#444544] leading-relaxed">
                  Refunds and price changes wait for a manager to approve, so no
                  surprises.
                </p>
              </div>
            </motion.div>

            {/* Card 05 */}
            <motion.div
              variants={cardVariants}
              whileHover={hoverEffect}
              transition={{ duration: 0.2, ease: EASINGS.easeOut }}
              className="rounded-3xl bg-white p-8 sm:p-9 flex flex-col justify-between ring-1 ring-[#E5DFD3] cursor-default"
            >
              <div className="flex items-center gap-3 mb-8">
                <div className="size-11 rounded-2xl bg-[#EA580C] text-white flex items-center justify-center">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <span className="text-sm font-extrabold text-[#EA580C]">
                  05
                </span>
              </div>
              <div>
                <h4 className="text-xl sm:text-2xl font-extrabold text-[#141514] tracking-tight mb-3">
                  A money record nobody can erase.
                </h4>
                <p className="text-sm sm:text-base text-[#444544] leading-relaxed">
                  Every cedi in and out is written down for good. Easy to check
                  at day&apos;s end.
                </p>
              </div>
            </motion.div>

            {/* Card 06 */}
            <motion.div
              variants={cardVariants}
              whileHover={hoverEffect}
              transition={{ duration: 0.2, ease: EASINGS.easeOut }}
              className="rounded-3xl bg-white p-8 sm:p-9 flex flex-col justify-between ring-1 ring-[#E5DFD3] cursor-default"
            >
              <div className="flex items-center gap-3 mb-8">
                <div className="size-11 rounded-2xl bg-[#0F5132] text-white flex items-center justify-center">
                  <Lock className="w-5 h-5" />
                </div>
                <span className="text-sm font-extrabold text-[#EA580C]">
                  06
                </span>
              </div>
              <div>
                <h4 className="text-xl sm:text-2xl font-extrabold text-[#141514] tracking-tight mb-3">
                  Safe sign-in for your staff.
                </h4>
                <p className="text-sm sm:text-base text-[#444544] leading-relaxed">
                  Each cashier gets their own PIN, and you choose who can see
                  what.
                </p>
              </div>
            </motion.div>

            {/* Card 07 - Wide (spans 2 cols on lg) */}
            <motion.div
              variants={cardVariants}
              whileHover={hoverEffect}
              transition={{ duration: 0.2, ease: EASINGS.easeOut }}
              className="lg:col-span-2 rounded-3xl bg-white p-8 sm:p-9 flex flex-col justify-between ring-1 ring-[#E5DFD3] cursor-default"
            >
              <div className="flex items-center gap-3 mb-8">
                <div className="size-11 rounded-2xl bg-[#EA580C] text-white flex items-center justify-center">
                  <BarChart3 className="w-5 h-5" />
                </div>
                <span className="text-sm font-extrabold text-[#EA580C]">
                  07
                </span>
              </div>
              <div>
                <h4 className="text-xl sm:text-2xl font-extrabold text-[#141514] tracking-tight mb-3">
                  Simple reports you&apos;ll actually read.
                </h4>
                <p className="text-sm sm:text-base text-[#444544] leading-relaxed max-w-xl">
                  See your best sellers, stock and staff at a glance.
                </p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
