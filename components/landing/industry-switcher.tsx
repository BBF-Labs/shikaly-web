"use client";

import React, { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Pill,
  Shirt,
  ShoppingCart,
  Wrench,
  Smartphone,
  Check,
} from "lucide-react";
import { EASINGS, SPRINGS } from "@/lib/motion";
import { IMAGES } from "@/lib/assets";

type IndustryKey = "pharmacy" | "boutique" | "supermarket" | "hardware" | "social";

interface IndustryData {
  key: IndustryKey;
  label: string;
  icon: React.ReactNode;
  tagline: string;
  summary: string;
  badge: string;
  image: string;
  sampleItems: {
    name: string;
    detail: string;
    price: string;
    tag: string;
    tagColor: string;
  }[];
  perks: string[];
}

export function IndustrySwitcher() {
  const [activeIndustry, setActiveIndustry] = useState<IndustryKey>("pharmacy");
  const shouldReduceMotion = useReducedMotion();

  const industries: IndustryData[] = [
    {
      key: "pharmacy",
      label: "Pharmacy & Chemist",
      icon: <Pill className="w-4 h-4" />,
      tagline: "Track expiry dates, batches and prescription orders",
      summary:
        "Built for Ghanaian community pharmacies and drug stores where dispensing without internet and monitoring expiry dates prevents massive losses.",
      badge: "BATCH & EXPIRY ENGINE",
      image: IMAGES.PHARMACY_COUNTER,
      sampleItems: [
        {
          name: "Amoxicillin 500mg (Box of 20)",
          detail: "Batch #AMX-2026 · Shelf Row 2",
          price: "GH₵ 65.00",
          tag: "Exp: Nov 2027",
          tagColor: "bg-[#DDF5EB] text-[#0D6832]",
        },
        {
          name: "Lonart DS Malaria Dose",
          detail: "Batch #LNT-881 · Counter Top",
          price: "GH₵ 90.00",
          tag: "Fast Seller",
          tagColor: "bg-[#FDE7D1] text-[#9A3412]",
        },
        {
          name: "Multivitamin Syrup 200ml",
          detail: "Batch #MVT-411 · Expiring in 28 days",
          price: "GH₵ 42.00",
          tag: "Expiring Soon",
          tagColor: "bg-[#FFEAE8] text-[#DC2626]",
        },
      ],
      perks: [
        "Automatic warnings 30 and 60 days before products expire",
        "Record batch numbers on every purchase and customer receipt",
        "Pharmacist and counter-hand separate PIN permissions",
      ],
    },
    {
      key: "boutique",
      label: "Fashion & Boutique",
      icon: <Shirt className="w-4 h-4" />,
      tagline: "Sizes, colors and customer deposits without spreadsheets",
      summary:
        "Ring up clothes, footwear and beauty products with quick barcode scans, variant filters, and layaway deposit tracking.",
      badge: "VARIANT & LAYAWAY",
      image: IMAGES.BOUTIQUE_RETAIL,
      sampleItems: [
        {
          name: "Linen Camp Shirt (Olive)",
          detail: "Size: L · Barcode: 700124",
          price: "GH₵ 280.00",
          tag: "In Stock (4)",
          tagColor: "bg-[#DDF5EB] text-[#0D6832]",
        },
        {
          name: "Leather Slide Sandals (Tan)",
          detail: "Size: 42 · Barcode: 700189",
          price: "GH₵ 350.00",
          tag: "In Stock (2)",
          tagColor: "bg-[#DDF5EB] text-[#0D6832]",
        },
        {
          name: "African Print Maxi Dress",
          detail: "Deposit paid: GH₵ 200 (Balance: GH₵ 180)",
          price: "GH₵ 380.00",
          tag: "Layaway Hold",
          tagColor: "bg-[#E8EEFF] text-[#2563EB]",
        },
      ],
      perks: [
        "Track size and color variants under one clean product card",
        "Handle partial deposits and print customer balance slips",
        "Instant WhatsApp digital receipts with your shop branding",
      ],
    },
    {
      key: "social",
      label: "Students & Social Sellers",
      icon: <Smartphone className="w-4 h-4" />,
      tagline: "Sell on WhatsApp, Snapchat & TikTok from your phone",
      summary:
        "No physical shop or expensive POS machine needed. Perfect for campus side-hustles, thrift clothing drops, cosmetics and packed food.",
      badge: "CAMPUS & SOCIAL COMMERCE",
      image: IMAGES.STUDENT_SELLER,
      sampleItems: [
        {
          name: "Vintage Oversized Thrift Hoodie",
          detail: "Snapchat Story Drop · 1 piece only",
          price: "GH₵ 140.00",
          tag: "Snap Link Paid",
          tagColor: "bg-[#DDF5EB] text-[#0D6832]",
        },
        {
          name: "Campus Jollof & Grilled Chicken Pack",
          detail: "Legon Hostel Delivery · 12:30pm Order",
          price: "GH₵ 55.00",
          tag: "MoMo Verified",
          tagColor: "bg-[#FDE7D1] text-[#9A3412]",
        },
        {
          name: "Organic Glow Face Oil 50ml",
          detail: "WhatsApp Catalog Order #89",
          price: "GH₵ 95.00",
          tag: "Rider Waybill Ready",
          tagColor: "bg-[#E8EEFF] text-[#2563EB]",
        },
      ],
      perks: [
        "Drop checkout links in WhatsApp chats, Snapchat stories & TikTok bio",
        "Buyers approve MoMo securely without your personal number",
        "Instant digital receipts with delivery notes for dispatch riders",
      ],
    },
    {
      key: "supermarket",
      label: "Supermarket & Mart",
      icon: <ShoppingCart className="w-4 h-4" />,
      tagline: "Fast barcode scanning with multiple cashier registers",
      summary:
        "Keep till lines moving at peak hours. Barcode scanner speed, cash drawer kicks, and day-end till reconciliations.",
      badge: "MULTI-TILL SPEED",
      image: IMAGES.SUPERMARKET_COUNTER,
      sampleItems: [
        {
          name: "Ideal Milk (Pack of 24 Cans)",
          detail: "Barcode: 60010992 · Aisle 4",
          price: "GH₵ 345.00",
          tag: "Wholesale Pack",
          tagColor: "bg-[#DDF5EB] text-[#0D6832]",
        },
        {
          name: "Gino Rice 5kg Bag",
          detail: "Barcode: 60021481 · Aisle 2",
          price: "GH₵ 125.00",
          tag: "High Volume",
          tagColor: "bg-[#FDE7D1] text-[#9A3412]",
        },
        {
          name: "Pepsodent Triple Action 140g",
          detail: "Barcode: 60088921 · Counter Till",
          price: "GH₵ 24.50",
          tag: "Counter Item",
          tagColor: "bg-[#DDF5EB] text-[#0D6832]",
        },
      ],
      perks: [
        "Scan barcodes instantly with phone camera or USB handheld scanner",
        "Close each cashier's register with blind cash float counting",
        "Move stock between store warehouse and retail shelves",
      ],
    },
    {
      key: "hardware",
      label: "Hardware & Electricals",
      icon: <Wrench className="w-4 h-4" />,
      tagline: "Bulk prices, delivery notes and customer credit ledger",
      summary:
        "Manage pieces, bundles, cartons and customer balances effortlessly with tamper-proof records.",
      badge: "CREDIT & BULK LEDGER",
      image: IMAGES.POS_HERO,
      sampleItems: [
        {
          name: "Schneider 32A Breaker Box",
          detail: "Unit: Pieces · Row C Electrical",
          price: "GH₵ 190.00",
          tag: "In Stock (16)",
          tagColor: "bg-[#DDF5EB] text-[#0D6832]",
        },
        {
          name: "Diamond Cement (50kg Bag)",
          detail: "Contractor Rate · 100 Bags on Site",
          price: "GH₵ 104.00",
          tag: "Delivery Note #102",
          tagColor: "bg-[#E8EEFF] text-[#2563EB]",
        },
        {
          name: "Copper Earth Rod 5/8 (5ft)",
          detail: "Customer Credit: K. Mensah Const.",
          price: "GH₵ 85.00",
          tag: "Ledger Debit",
          tagColor: "bg-[#FFF5EA] text-[#EA580C]",
        },
      ],
      perks: [
        "Print delivery waybills and numbered formal invoices",
        "Keep track of contractor balances with SMS statement links",
        "Set custom bulk discounts that apply automatically at till",
      ],
    },
  ];

  const current =
    industries.find((i) => i.key === activeIndustry) || industries[0];

  return (
    <section
      id="industry"
      className="scroll-mt-24 py-20 md:py-28 bg-[#FAF7F2] text-[#141514]"
    >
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
            Fits Your Kind of Business
          </div>
          <h2 className="text-4xl sm:text-5xl lg:text-[56px] font-extrabold tracking-tight leading-[1.05] text-[#141514]">
            Ready for your shop.{" "}
            <span className="text-[#EA580C]">No setup headaches.</span>
          </h2>
          <p className="mt-5 text-base sm:text-lg text-[#444544] leading-relaxed">
            Whether you run a physical retail counter, a pharmacy, or sell online
            from your phone on WhatsApp and Snapchat, Shikaly gives you the
            exact tools you need.
          </p>
        </motion.div>

        {/* Industry Tabs */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-10">
          {industries.map((ind) => {
            const isActive = activeIndustry === ind.key;
            return (
              <button
                key={ind.key}
                type="button"
                onClick={() => setActiveIndustry(ind.key)}
                className={`relative inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-colors cursor-pointer select-none ${
                  isActive
                    ? "text-white"
                    : "text-[#444544] bg-white ring-1 ring-[#E5DFD3] hover:bg-[#F3EDE4]"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeIndustryPill"
                    className="absolute inset-0 rounded-full bg-[#0F5132]"
                    transition={
                      shouldReduceMotion ? { duration: 0 } : SPRINGS.snappy
                    }
                    style={{ zIndex: 0 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-2">
                  {ind.icon}
                  <span>{ind.label}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Dynamic Industry Card — Hero-style left/right split */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current.key}
            initial={{
              opacity: 0,
              transform: shouldReduceMotion
                ? "translateY(0)"
                : "translateY(12px)",
            }}
            animate={{
              opacity: 1,
              transform: "translateY(0)",
            }}
            exit={{
              opacity: 0,
              transform: shouldReduceMotion
                ? "translateY(0)"
                : "translateY(-8px)",
            }}
            transition={{ duration: 0.25, ease: EASINGS.easeOut }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center"
          >
            {/* Left Column: Large prominent image with floating register card */}
            <div className="lg:col-span-6 relative">
              {/* Full-height image */}
              <div className="relative rounded-[32px] overflow-hidden ring-1 ring-[#E5DFD3] aspect-4/3 lg:aspect-3/4">
                <Image
                  src={current.image}
                  alt={current.label}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  priority
                />
                {/* Ambient top and bottom gradients for legibility */}
                <div className="absolute inset-0 bg-linear-to-b from-black/50 via-transparent to-black/30 pointer-events-none" />

                {/* Industry label at top of image (never obscured by card) */}
                <div className="absolute top-4 sm:top-5 left-4 sm:left-5 right-4 sm:right-5 flex items-center justify-between gap-2 z-10 pointer-events-none">
                  <div className="flex items-center gap-2 bg-black/45 backdrop-blur-md px-3 py-1.5 rounded-full ring-1 ring-white/20">
                    <span className="size-6 rounded-full bg-[#0F5132] text-white flex items-center justify-center text-xs">
                      {current.icon}
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-white drop-shadow-sm whitespace-nowrap">
                      {current.label} in Ghana
                    </span>
                  </div>
                  <span className="text-[10px] sm:text-[11px] font-bold text-white bg-black/45 backdrop-blur-md px-2.5 py-1 rounded-full ring-1 ring-white/20 whitespace-nowrap shrink-0">
                    {current.key === "social"
                      ? "Phone Ready"
                      : "Offline Ready"}
                  </span>
                </div>
              </div>

              {/* Floating register card — centered overlap on mobile, absolute bottom-right on desktop */}
              <motion.div
                initial={{
                  opacity: 0,
                  transform: shouldReduceMotion
                    ? "scale(1)"
                    : "scale(0.96) translateY(12px)",
                }}
                animate={{
                  opacity: 1,
                  transform: "scale(1) translateY(0)",
                }}
                transition={{
                  delay: 0.15,
                  duration: 0.4,
                  ease: EASINGS.easeOut,
                }}
                className="relative -mt-12 sm:mt-0 sm:absolute sm:-bottom-6 sm:right-4 lg:-right-6 z-10 w-[calc(100%-1.5rem)] sm:w-[320px] max-w-sm sm:max-w-none mx-auto sm:mx-0 rounded-[24px] bg-white p-4 ring-1 ring-[#E5DFD3] shadow-[0_16px_40px_-12px_rgba(0,0,0,0.15)]"
              >
                <div className="text-[10px] font-bold uppercase tracking-widest text-[#6B726C] mb-3">
                  Live register preview
                </div>
                <div className="space-y-2">
                  {current.sampleItems.slice(0, 2).map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between py-1.5"
                    >
                      <div className="min-w-0 mr-3">
                        <div className="text-[13px] font-bold text-[#141514] truncate">
                          {item.name}
                        </div>
                        <div className="text-[11px] text-[#6B726C] truncate">
                          {item.detail}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-[13px] font-extrabold text-[#141514] tabular-nums">
                          {item.price}
                        </div>
                        <span
                          className={`inline-block text-[9px] font-bold px-1.5 py-0.5 rounded ${item.tagColor}`}
                        >
                          {item.tag}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-2 pt-2 border-t border-[#E5DFD3] flex items-center justify-between">
                  <span className="text-[10px] text-[#6B726C]">
                    {current.sampleItems.length} items
                  </span>
                  <span className="text-[11px] font-bold text-[#0F5132]">
                    Ready to charge →
                  </span>
                </div>
              </motion.div>
            </div>

            {/* Right Column: Text content + perks + full item list */}
            <div className="lg:col-span-6 space-y-6 pt-8 lg:pt-0">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#0F5132] px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-white">
                {current.badge}
              </span>

              <h3 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#141514] leading-[1.1]">
                {current.tagline}
              </h3>

              <p className="text-base text-[#6B726C] leading-relaxed max-w-lg">
                {current.summary}
              </p>

              {/* Perk Bullets with staggered appearance */}
              <ul className="space-y-3 pt-2">
                {current.perks.map((perk, i) => (
                  <motion.li
                    key={`${current.key}-${i}`}
                    initial={{
                      opacity: 0,
                      transform: shouldReduceMotion
                        ? "translateX(0)"
                        : "translateX(-8px)",
                    }}
                    animate={{
                      opacity: 1,
                      transform: "translateX(0)",
                    }}
                    transition={{
                      delay: 0.1 + i * 0.06,
                      duration: 0.35,
                      ease: EASINGS.easeOut,
                    }}
                    className="flex items-start gap-3 text-sm text-[#444544]"
                  >
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#0F5132] text-white mt-0.5">
                      <Check className="w-3 h-3" strokeWidth={3} />
                    </span>
                    <span>{perk}</span>
                  </motion.li>
                ))}
              </ul>

              {/* Full item register — clean list on paper background */}
              <div className="rounded-[20px] bg-[#F3EDE4] p-5 space-y-2.5 mt-4">
                <div className="text-[10px] font-bold uppercase tracking-widest text-[#6B726C] pb-2 border-b border-[#E5DFD3]">
                  Sample register items
                </div>
                {current.sampleItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl bg-white p-3.5 ring-1 ring-[#E5DFD3] flex items-center justify-between"
                  >
                    <div className="min-w-0 mr-3">
                      <div className="text-sm font-bold text-[#141514]">
                        {item.name}
                      </div>
                      <div className="text-xs text-[#6B726C] mt-0.5">
                        {item.detail}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-extrabold text-[#141514] tabular-nums">
                        {item.price}
                      </div>
                      <span
                        className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-md mt-0.5 ${item.tagColor}`}
                      >
                        {item.tag}
                      </span>
                    </div>
                  </div>
                ))}
                <div className="pt-2 flex items-center justify-between text-xs text-[#6B726C] font-medium">
                  <span>Quick total: {current.sampleItems.length} items</span>
                  <span className="font-extrabold text-[#141514] text-sm">
                    {current.key === "social"
                      ? "Paid directly to your MoMo →"
                      : "Ready to charge MoMo / Cash →"}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
