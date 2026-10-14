"use client";

import React from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { PAYMENT_METHODS } from "@/lib/assets";
import { EASINGS } from "@/lib/motion";

export function PaymentBar() {
  const shouldReduceMotion = useReducedMotion();

  const partners = [
    { name: "MTN MoMo", icon: PAYMENT_METHODS.MTN_MOMO },
    { name: "Telecel Cash", icon: PAYMENT_METHODS.TELECEL_CASH },
    { name: "AirtelTigo Money", icon: PAYMENT_METHODS.AIRTELTIGO_MONEY },
    { name: "Visa", icon: PAYMENT_METHODS.VISA },
    { name: "Mastercard", icon: PAYMENT_METHODS.MASTERCARD },
  ];

  return (
    <section className="py-5 bg-[#0B3A24] text-[#FAF7F2]">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <motion.div
          initial={{
            opacity: 0,
            transform: shouldReduceMotion ? "translateY(0)" : "translateY(8px)",
          }}
          whileInView={{ opacity: 1, transform: "translateY(0)" }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, ease: EASINGS.easeOut }}
          className="flex flex-wrap items-center justify-center gap-x-3 sm:gap-x-6 gap-y-3"
        >
          {/* Eyebrow label */}
          <span className="text-sm font-semibold tracking-[0.12em] text-[#EA580C] uppercase mr-2">
            Buyers Pay With
          </span>

          {partners.map((partner, index) => (
            <React.Fragment key={partner.name}>
              {index > 0 && (
                <span
                  className="text-white/20 text-sm select-none"
                  aria-hidden="true"
                >
                  ·
                </span>
              )}
              <div className="inline-flex items-center gap-2 text-base sm:text-lg font-extrabold text-[#FAF7F2]">
                <span className="relative w-6 h-6 flex items-center justify-center shrink-0">
                  <Image
                    src={partner.icon}
                    alt={partner.name}
                    width={24}
                    height={24}
                    className="object-contain brightness-0 invert"
                  />
                </span>
                <span>{partner.name}</span>
              </div>
            </React.Fragment>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
