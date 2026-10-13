"use client";

import React from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { IMAGES } from "@/lib/assets";
import { EASINGS } from "@/lib/motion";

export function PaymentBar() {
  const shouldReduceMotion = useReducedMotion();

  const partners = [
    { name: "Paystack", icon: null },
    { name: "MTN MoMo", icon: IMAGES.PAYMENTS.MTN_MOMO },
    { name: "Telecel Cash", icon: IMAGES.PAYMENTS.TELECEL_CASH },
    { name: "AirtelTigo Money", icon: IMAGES.PAYMENTS.AIRTELTIGO_MONEY },
    { name: "Cards", icon: IMAGES.PAYMENTS.VISA },
  ];

  return (
    <section className="py-12 border-y border-black/5 bg-[#FAF7F2]">
      <div className="mx-auto max-w-7xl px-6 lg:px-12 text-center">
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, ease: EASINGS.easeOut }}
          className="text-xs font-bold uppercase tracking-widest text-[#787978] mb-6"
        >
          Get paid your customers&apos; favourite way
        </motion.p>

        <motion.div
          initial={{ opacity: 0, transform: shouldReduceMotion ? "translateY(0)" : "translateY(10px)" }}
          whileInView={{ opacity: 1, transform: "translateY(0)" }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, ease: EASINGS.easeOut }}
          className="flex flex-wrap items-center justify-center gap-x-6 sm:gap-x-10 gap-y-4 text-lg sm:text-xl font-extrabold text-[#191A19]"
        >
          {partners.map((partner, index) => (
            <React.Fragment key={partner.name}>
              <motion.div
                whileHover={shouldReduceMotion ? {} : { transform: "translateY(-1px)" }}
                transition={{ duration: 0.16, ease: EASINGS.easeOut }}
                className="inline-flex items-center gap-2 hover:text-[#EA580C] transition-colors cursor-default"
              >
                {partner.icon && (
                  <span className="relative w-5 h-5 flex items-center justify-center shrink-0">
                    <Image
                      src={partner.icon}
                      alt={partner.name}
                      width={20}
                      height={20}
                      className="object-contain"
                    />
                  </span>
                )}
                <span>{partner.name}</span>
              </motion.div>
              {index < partners.length - 1 && (
                <span className="text-[#EA580C] text-sm select-none" aria-hidden="true">
                  ✦
                </span>
              )}
            </React.Fragment>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
