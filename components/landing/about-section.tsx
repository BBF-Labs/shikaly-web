"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Lock, Landmark, FileText } from "lucide-react";
import { EASINGS } from "@/lib";

export function AboutSection() {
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

  const statCards = [
    {
      value: "17",
      label: "Tools ready from day one",
      bgClass: "bg-[#181918] text-white",
      valueColor: "text-[#EA580C]",
      labelColor: "text-gray-200",
    },
    {
      value: "6 yrs",
      label: "We keep your records at least this long",
      bgClass: "bg-[#FDE7D1] text-[#141514]",
      valueColor: "text-[#141514]",
      labelColor: "text-[#444544]",
    },
    {
      value: "0",
      label: "Cedis of your money held by us",
      bgClass: "bg-[#DDF5EB] text-[#141514]",
      valueColor: "text-[#141514]",
      labelColor: "text-[#33443A]",
    },
    {
      value: "2",
      label: "People needed to okay any big change",
      bgClass: "bg-[#E8EEFF] text-[#141514]",
      valueColor: "text-[#141514]",
      labelColor: "text-[#333D55]",
    },
  ];

  return (
    <section id="about" className="scroll-mt-24 py-20 sm:py-28 bg-[#FAF7F2]">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        {/* Top Story Grid */}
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
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start mb-16"
        >
          <div className="lg:col-span-7">
            <div className="text-xs sm:text-[13px] font-extrabold uppercase tracking-wider text-[#EA580C] mb-3">
              ✦ About us
            </div>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#141514] leading-[1.12]">
              Made for the shops
              <br />
              <span className="text-[#EA580C]">that keep Ghana</span>
              <br />
              running.
            </h2>
          </div>

          <div className="lg:col-span-5 lg:pt-8">
            <p className="text-base sm:text-lg text-[#555655] leading-relaxed">
              Shikaly is made by BetaForge Labs, the team behind Qz. We started
              with one pharmacy and a simple test: a full week of real sales,
              including times with no internet, ending with cash that matched
              and not a single order lost or counted twice.
            </p>
          </div>
        </motion.div>

        {/* 4 Stat Cards */}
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
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-20"
        >
          {statCards.map((stat) => (
            <motion.div
              key={stat.label}
              variants={cardVariants}
              whileHover={
                shouldReduceMotion ? {} : { transform: "translateY(-3px)" }
              }
              transition={{ duration: 0.2, ease: EASINGS.easeOut }}
              className={`rounded-3xl p-8 flex flex-col justify-between shadow-sm min-h-42.5 cursor-default ${stat.bgClass}`}
            >
              <div
                className={`text-4xl sm:text-5xl font-extrabold mb-4 ${stat.valueColor}`}
              >
                {stat.value}
              </div>
              <p
                className={`text-sm font-semibold leading-snug ${stat.labelColor}`}
              >
                {stat.label}
              </p>
            </motion.div>
          ))}
        </motion.div>

        {/* Promises Section */}
        <div className="mb-14">
          <motion.h3
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-30px" }}
            transition={{ duration: 0.4 }}
            className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#141514] mb-8"
          >
            Our promises to you ✦
          </motion.h3>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-40px" }}
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: {
                  staggerChildren: shouldReduceMotion ? 0 : 0.08,
                },
              },
            }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {/* Promise 01 */}
            <motion.div
              variants={cardVariants}
              whileHover={
                shouldReduceMotion ? {} : { transform: "translateY(-2px)" }
              }
              transition={{ duration: 0.2, ease: EASINGS.easeOut }}
              className="rounded-3xl bg-white p-8 sm:p-9 shadow-sm border border-black/5 flex flex-col justify-between min-h-55 cursor-default"
            >
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#EA580C] mb-6">
                <span>01</span>
                <Lock className="w-4 h-4 text-[#EA580C]" />
              </div>
              <div>
                <h4 className="text-xl font-extrabold text-[#141514] mb-3">
                  Your data stays yours
                </h4>
                <p className="text-sm text-[#555655] leading-relaxed">
                  Our staff can&apos;t see your sales, stock, workers or
                  customers. If support needs to look, you say yes first, they
                  can only look, and only for a short time.
                </p>
              </div>
            </motion.div>

            {/* Promise 02 */}
            <motion.div
              variants={cardVariants}
              whileHover={
                shouldReduceMotion ? {} : { transform: "translateY(-2px)" }
              }
              transition={{ duration: 0.2, ease: EASINGS.easeOut }}
              className="rounded-3xl bg-white p-8 sm:p-9 shadow-sm border border-black/5 flex flex-col justify-between min-h-55 cursor-default"
            >
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#EA580C] mb-6">
                <span>02</span>
                <Landmark className="w-4 h-4 text-[#EA580C]" />
              </div>
              <div>
                <h4 className="text-xl font-extrabold text-[#141514] mb-3">
                  Your money goes straight to you
                </h4>
                <p className="text-sm text-[#555655] leading-relaxed">
                  Payments go through Paystack, which is overseen by the Bank of
                  Ghana, and land directly in your account. We never hold your
                  money.
                </p>
              </div>
            </motion.div>

            {/* Promise 03 */}
            <motion.div
              variants={cardVariants}
              whileHover={
                shouldReduceMotion ? {} : { transform: "translateY(-2px)" }
              }
              transition={{ duration: 0.2, ease: EASINGS.easeOut }}
              className="rounded-3xl bg-white p-8 sm:p-9 shadow-sm border border-black/5 flex flex-col justify-between min-h-55 cursor-default"
            >
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#EA580C] mb-6">
                <span>03</span>
                <FileText className="w-4 h-4 text-[#EA580C]" />
              </div>
              <div>
                <h4 className="text-xl font-extrabold text-[#141514] mb-3">
                  We follow the rules
                </h4>
                <p className="text-sm text-[#555655] leading-relaxed">
                  Your information is locked and protected, we&apos;re
                  registered with the Data Protection Commission, and records
                  are kept as Ghana&apos;s law (Act 915) requires.
                </p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
