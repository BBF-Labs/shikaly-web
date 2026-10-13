"use client";

import React, { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ShoppingCart,
  Package,
  Smartphone,
  Tag,
  FileSpreadsheet,
  Wifi,
  Lock,
  Users,
  Handshake,
  Eye,
  Receipt,
  BarChart3,
  Store,
  CheckCircle2,
  Sparkles,
  Share2,
} from "lucide-react";
import { EASINGS, SPRINGS } from "@/lib/motion";

type FilterTab = "all" | "coming_soon" | "smart_helper";

interface FeatureCard {
  id: string;
  num: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  bgClass: string;
  textClass: string;
  badgeClass?: string;
  category: "all" | "coming_soon" | "smart_helper";
}

export function FeaturesSection() {
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const shouldReduceMotion = useReducedMotion();

  const features: FeatureCard[] = [
    {
      id: "01",
      num: "01",
      icon: <ShoppingCart className="w-4 h-4 text-[#EA580C]" />,
      title: "Selling at the counter",
      description: "Ring up sales, print receipts, handle returns and close the till at day's end.",
      bgClass: "bg-[#181918] text-white",
      textClass: "text-gray-300",
      category: "all",
    },
    {
      id: "02",
      num: "02",
      icon: <Share2 className="w-4 h-4 text-[#EA580C]" />,
      title: "Selling on WhatsApp & Snapchat",
      description: "Drop MoMo payment links in DMs and stories. Customers pay securely without calling for your number, and riders get digital receipts.",
      bgClass: "bg-[#FDE7D1] text-[#141514]",
      textClass: "text-[#444544]",
      category: "all",
    },
    {
      id: "03",
      num: "03",
      icon: <Package className="w-4 h-4 text-[#EA580C]" />,
      title: "Stock on your shelves & catalogs",
      description: "See what you have, what's expiring and what's running low, in every shop.",
      bgClass: "bg-white text-[#141514] border border-black/5 shadow-sm",
      textClass: "text-[#555655]",
      category: "all",
    },
    {
      id: "04",
      num: "04",
      icon: <Smartphone className="w-4 h-4 text-[#0D6832]" />,
      title: "Getting paid",
      description: "Accept MoMo and cards. See when money lands in your account.",
      bgClass: "bg-[#DDF5EB] text-[#141514]",
      textClass: "text-[#444544]",
      category: "all",
    },
    {
      id: "05",
      num: "05",
      icon: <Tag className="w-4 h-4 text-[#EA580C]" />,
      title: "Your product list",
      description: "Names, sizes, prices and barcodes, all in one tidy list.",
      bgClass: "bg-white text-[#141514] border border-black/5 shadow-sm",
      textClass: "text-[#555655]",
      category: "all",
    },
    {
      id: "06",
      num: "06",
      icon: <FileSpreadsheet className="w-4 h-4 text-[#EA580C]" />,
      title: "Money record",
      description: "Every cedi in and out, written down for good and never edited.",
      bgClass: "bg-white text-[#141514] border border-black/5 shadow-sm",
      textClass: "text-[#555655]",
      category: "all",
    },
    {
      id: "07",
      num: "07",
      icon: <Wifi className="w-4 h-4 text-[#EA580C]" />,
      title: "Works without internet",
      description: "Keep selling offline. Sales catch up on their own when you reconnect.",
      bgClass: "bg-white text-[#141514] border border-black/5 shadow-sm",
      textClass: "text-[#555655]",
      category: "all",
    },
    {
      id: "08",
      num: "08",
      icon: <Lock className="w-4 h-4 text-[#2563EB]" />,
      title: "Safe sign-in",
      description: "Fingerprint or face sign-in, extra codes, and control over who sees what.",
      bgClass: "bg-[#E8EEFF] text-[#141514]",
      textClass: "text-[#444544]",
      category: "all",
    },
    {
      id: "09",
      num: "09",
      icon: <Users className="w-4 h-4 text-[#EA580C]" />,
      title: "Your staff",
      description: "Add workers, give them jobs, track their shifts and activity.",
      bgClass: "bg-white text-[#141514] border border-black/5 shadow-sm",
      textClass: "text-[#555655]",
      category: "all",
    },
    {
      id: "10",
      num: "10",
      icon: <Handshake className="w-4 h-4 text-[#EA580C]" />,
      title: "Second okay",
      description: "Big refunds and price changes wait for a manager to approve.",
      bgClass: "bg-white text-[#141514] border border-black/5 shadow-sm",
      textClass: "text-[#555655]",
      category: "all",
    },
    {
      id: "11",
      num: "11",
      icon: <Eye className="w-4 h-4 text-[#EA580C]" />,
      title: "Activity history",
      description: "A permanent list of every important action, and who did it.",
      bgClass: "bg-white text-[#141514] border border-black/5 shadow-sm",
      textClass: "text-[#555655]",
      category: "all",
    },
    {
      id: "12",
      num: "12",
      icon: <Receipt className="w-4 h-4 text-[#EA580C]" />,
      title: "Receipts and invoices",
      description: "Neatly numbered receipts, invoices and credit notes. None go missing.",
      bgClass: "bg-[#FFEAE8] text-[#141514]",
      textClass: "text-[#444544]",
      category: "all",
    },
    {
      id: "13",
      num: "13",
      icon: <BarChart3 className="w-4 h-4 text-[#EA580C]" />,
      title: "Easy reports",
      description: "Sales, stock and staff reports you can read and download.",
      bgClass: "bg-white text-[#141514] border border-black/5 shadow-sm",
      textClass: "text-[#555655]",
      category: "all",
    },
    {
      id: "14",
      num: "14",
      icon: <Store className="w-4 h-4 text-[#EA580C]" />,
      title: "Business setup",
      description: "Your shop details, branches, type of business and currency.",
      bgClass: "bg-white text-[#141514] border border-black/5 shadow-sm",
      textClass: "text-[#555655]",
      category: "all",
    },
    {
      id: "15",
      num: "15",
      icon: <CheckCircle2 className="w-4 h-4 text-[#0D6832]" />,
      title: "Getting verified",
      description: "Upload your licences and papers so you're ready to receive payments.",
      bgClass: "bg-white text-[#141514] border border-black/5 shadow-sm",
      textClass: "text-[#555655]",
      category: "all",
    },
    {
      id: "coming-next",
      num: "✦",
      icon: <Sparkles className="w-4 h-4 text-white" />,
      title: "Even more on the way",
      description: "Online shop, customer list, WhatsApp orders, reminders and a smart helper.",
      bgClass: "bg-[#144A3C] text-white",
      textClass: "text-white/80",
      badgeClass: "COMING NEXT",
      category: "coming_soon",
    },
  ];

  const filteredFeatures = features.filter((item) => {
    if (activeTab === "all") return true;
    if (activeTab === "coming_soon") return item.category === "coming_soon" || item.id === "coming-next";
    if (activeTab === "smart_helper") return item.id === "coming-next" || item.id === "02" || item.id === "12";
    return true;
  });

  const tabs: { key: FilterTab; label: string }[] = [
    { key: "all", label: "Available now" },
    { key: "coming_soon", label: "Coming soon" },
    { key: "smart_helper", label: "Smart helper (later)" },
  ];

  return (
    <section id="features" className="scroll-mt-24 py-20 sm:py-28 bg-[#FAF7F2]">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, transform: shouldReduceMotion ? "translateY(0)" : "translateY(16px)" }}
          whileInView={{ opacity: 1, transform: "translateY(0)" }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.5, ease: EASINGS.easeOut }}
          className="text-center max-w-3xl mx-auto mb-12"
        >
          <div className="text-xs sm:text-[13px] font-extrabold uppercase tracking-wider text-[#EA580C] mb-3">
            ✦ Everything Shikaly does
          </div>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#141514] leading-[1.12]">
            Turn on what you need.{" "}
            <span className="text-[#EA580C]">Add the rest later.</span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#555655] leading-relaxed">
            Every part of Shikaly does one job well. Start with selling today,
            switch on more as your business grows.
          </p>

          {/* Filter Pills Selector with smooth layoutId indicator */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mt-8">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`relative px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-colors cursor-pointer select-none ${
                    isActive
                      ? "text-white"
                      : "text-[#343534] bg-white border border-black/10 hover:bg-black/5"
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeFilterPill"
                      className="absolute inset-0 rounded-full bg-[#181918]"
                      transition={shouldReduceMotion ? { duration: 0 } : SPRINGS.snappy}
                      style={{ zIndex: 0 }}
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Feature Cards Grid (3 columns) with AnimatePresence & layout */}
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          <AnimatePresence mode="popLayout">
            {filteredFeatures.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{
                  opacity: 0,
                  transform: shouldReduceMotion ? "scale(1)" : "scale(0.96)",
                }}
                animate={{
                  opacity: 1,
                  transform: "scale(1)",
                }}
                exit={{
                  opacity: 0,
                  transform: shouldReduceMotion ? "scale(1)" : "scale(0.96)",
                }}
                whileHover={
                  shouldReduceMotion
                    ? {}
                    : { transform: "translateY(-3px)" }
                }
                transition={{
                  duration: 0.2,
                  ease: EASINGS.easeOut,
                }}
                className={`rounded-3xl p-7 sm:p-8 flex flex-col justify-between min-h-47.5 cursor-default ${item.bgClass}`}
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2 text-xs font-extrabold">
                    {item.badgeClass ? (
                      <span className="text-[#EA580C] text-[11px] font-black uppercase tracking-wider">
                        ✦ {item.badgeClass}
                      </span>
                    ) : (
                      <>
                        <span className="text-[#EA580C] text-sm">{item.num}</span>
                        {item.icon}
                      </>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-extrabold tracking-tight mb-2">
                    {item.title}
                  </h3>
                  <p className={`text-sm leading-relaxed ${item.textClass}`}>
                    {item.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
