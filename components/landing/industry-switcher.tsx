"use client";

import React, { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Pill,
  Shirt,
  ShoppingCart,
  Wrench,
  Smartphone,
  Check,
  Barcode,
  Share2,
} from "lucide-react";
import { EASINGS, SPRINGS } from "@/lib/motion";

type IndustryKey = "pharmacy" | "boutique" | "supermarket" | "hardware" | "social";

interface IndustryData {
  key: IndustryKey;
  label: string;
  icon: React.ReactNode;
  tagline: string;
  summary: string;
  badge: string;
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
      summary: "Built for Ghanaian community pharmacies and drug stores where dispensing without internet and monitoring expiry dates prevents massive losses.",
      badge: "BATCH & EXPIRY ENGINE",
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
      summary: "Ring up clothes, footwear and beauty products with quick barcode scans, variant filters, and layaway deposit tracking.",
      badge: "VARIANT & LAYAWAY",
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
      summary: "No physical shop or expensive POS machine needed. Perfect for campus side-hustles, thrift clothing drops, cosmetics and packed food. Drop payment links in DMs and stories, collect MoMo securely, and send automated receipts to dispatch riders.",
      badge: "CAMPUS & SOCIAL COMMERCE",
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
        "Drop quick checkout links straight into your WhatsApp chats, Snapchat stories & TikTok bio",
        "Buyers approve MoMo securely on their phone without you giving out your personal number",
        "Instant digital receipts with delivery notes and hostel/house directions for delivery riders",
      ],
    },
    {
      key: "supermarket",
      label: "Supermarket & Mart",
      icon: <ShoppingCart className="w-4 h-4" />,
      tagline: "Fast barcode scanning with multiple cashier registers",
      summary: "Keep till lines moving at peak hours. Barcode scanner speed, cash drawer kicks, and day-end till reconciliations.",
      badge: "MULTI-TILL SPEED",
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
      summary: "Manage pieces, bundles, cartons and customer balances effortlessly with tamper-proof records.",
      badge: "CREDIT & BULK LEDGER",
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

  const current = industries.find((i) => i.key === activeIndustry) || industries[0];

  return (
    <section id="industry" className="scroll-mt-24 py-20 sm:py-28 bg-[#FAF7F2] border-t border-black/5">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="text-xs sm:text-[13px] font-extrabold uppercase tracking-wider text-[#EA580C] mb-3">
            ✦ Fits your kind of business
          </div>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#141514] leading-[1.12]">
            Ready for your shop.{" "}
            <span className="text-[#EA580C]">No setup headaches.</span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#555655] leading-relaxed">
            Whether you run a physical retail counter, a pharmacy, or sell online
            from your phone on WhatsApp and Snapchat, Shikaly gives you the exact tools you need.
          </p>

          {/* Industry Tabs Pill Switcher */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mt-8">
            {industries.map((ind) => {
              const isActive = activeIndustry === ind.key;
              return (
                <button
                  key={ind.key}
                  type="button"
                  onClick={() => setActiveIndustry(ind.key)}
                  className={`relative inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-colors cursor-pointer select-none ${
                    isActive
                      ? "text-white"
                      : "text-[#343534] bg-white border border-black/10 hover:bg-black/5"
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeIndustryPill"
                      className="absolute inset-0 rounded-full bg-[#181918]"
                      transition={shouldReduceMotion ? { duration: 0 } : SPRINGS.snappy}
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
        </div>

        {/* Dynamic Card Display */}
        <div className="mx-auto max-w-5xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.key}
              initial={{
                opacity: 0,
                transform: shouldReduceMotion ? "translateY(0)" : "translateY(12px)",
              }}
              animate={{
                opacity: 1,
                transform: "translateY(0)",
              }}
              exit={{
                opacity: 0,
                transform: shouldReduceMotion ? "translateY(0)" : "translateY(-12px)",
              }}
              transition={{ duration: 0.25, ease: EASINGS.easeOut }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 rounded-[36px] bg-white p-8 sm:p-10 lg:p-12 card-sheen border border-black/5 items-center"
            >
              {/* Left Column: Overview & Industry Perks */}
              <div className="lg:col-span-6 space-y-6">
                <span className="inline-block rounded-full bg-[#FFF5EA] px-3.5 py-1 text-xs font-black uppercase tracking-wider text-[#EA580C] border border-[#EA580C]/15">
                  ✦ {current.badge}
                </span>

                <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#141514] leading-snug">
                  {current.tagline}
                </h3>

                <p className="text-sm sm:text-base text-[#555655] leading-relaxed">
                  {current.summary}
                </p>

                {/* Bullet Points */}
                <ul className="space-y-3 pt-2">
                  {current.perks.map((perk, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-[#343534] font-medium">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#D4F4E4] text-[#0D6832] mt-0.5">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Right Column: Simulated Till Item Register */}
              <div className="lg:col-span-6">
                <div className="rounded-3xl bg-[#FAF8F5] p-6 border border-black/5 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-black/5">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#777877] flex items-center gap-1.5">
                      {current.key === "social" ? (
                        <>
                          <Share2 className="w-3.5 h-3.5 text-[#EA580C]" />
                          <span>Social link & checkout view</span>
                        </>
                      ) : (
                        <>
                          <Barcode className="w-3.5 h-3.5 text-[#EA580C]" />
                          <span>Live register view</span>
                        </>
                      )}
                    </div>
                    <span className="text-xs font-extrabold text-[#0D6832] bg-[#D4F4E4] px-2.5 py-0.5 rounded-full">
                      {current.key === "social" ? "Phone Ready" : "Offline Ready"}
                    </span>
                  </div>

                  {/* Sample Items List */}
                  <div className="space-y-2.5">
                    {current.sampleItems.map((item, idx) => (
                      <div
                        key={idx}
                        className="rounded-2xl bg-white p-4 border border-black/5 flex items-center justify-between shadow-xs"
                      >
                        <div>
                          <div className="text-sm font-extrabold text-[#141514]">
                            {item.name}
                          </div>
                          <div className="text-xs text-[#777877] mt-0.5">
                            {item.detail}
                          </div>
                        </div>

                        <div className="text-right">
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
                  </div>

                  <div className="pt-2 flex items-center justify-between text-xs text-[#666666] font-medium">
                    <span>
                      {current.key === "social" ? "No card or POS device needed" : "Quick total: 3 items"}
                    </span>
                    <span className="font-extrabold text-[#141514] text-sm">
                      {current.key === "social" ? "Paid directly to your MoMo →" : "Ready to charge MoMo / Cash →"}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
