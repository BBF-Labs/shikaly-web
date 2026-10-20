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
  Milestone,
  Share2,
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
} from "lucide-react";
import { EASINGS, BUTTON_PRESS, SPRINGS } from "@/lib";

type FilterTab = "all" | "coming_soon" | "smart_helper";

interface FeatureCard {
  id: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  category: "all" | "coming_soon" | "smart_helper";
  badge?: string;
}

interface FeatureSectionGroup {
  id: string;
  number: string;
  title: string;
  tagline: string;
  bg: string;
  cardBg: string;
  accentColor: string;
  items: FeatureCard[];
}

export function FeaturesSection() {
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  // 4 Curated Sections with blending background tones & coordinated card palettes
  const sections: FeatureSectionGroup[] = [
    {
      id: "counter",
      number: "01",
      title: "Counter & Till",
      tagline: "Fast checkout, offline selling, and clean receipts.",
      bg: "#0B3A24", // Shikaly Signature Deep Forest
      cardBg: "bg-[#12472F]",
      accentColor: "#EA580C",
      items: [
        {
          id: "01",
          icon: <ShoppingCart className="w-5 h-5" />,
          title: "Selling at the counter",
          description:
            "Ring up sales, print receipts, handle returns and close the till at day's end.",
          category: "all",
        },
        {
          id: "02",
          icon: <Share2 className="w-5 h-5" />,
          title: "Selling on WhatsApp & Snapchat",
          description:
            "Drop MoMo payment links in DMs and stories. Customers pay securely without calling for your number.",
          category: "all",
        },
        {
          id: "07",
          icon: <Wifi className="w-5 h-5" />,
          title: "Works without internet",
          description:
            "Keep selling offline. Sales catch up on their own when you reconnect.",
          category: "all",
          badge: "100% Offline",
        },
        {
          id: "12",
          icon: <Receipt className="w-5 h-5" />,
          title: "Receipts and invoices",
          description:
            "Neatly numbered receipts, invoices and credit notes. None go missing.",
          category: "all",
        },
      ],
    },
    {
      id: "stock",
      number: "02",
      title: "Stock & Inventory",
      tagline: "Track expiry dates, barcodes, and inventory levels.",
      bg: "#082C1B", // Deep, calm forest tone
      cardBg: "bg-[#0E3824]", // Rich muted card tone
      accentColor: "#10B981", // Calmed emerald accent (replaces bright neon #27FB6B)
      items: [
        {
          id: "03",
          icon: <Package className="w-5 h-5" />,
          title: "Stock on shelves & catalogs",
          description:
            "See what you have, what's expiring and what's running low, in every shop.",
          category: "all",
        },
        {
          id: "05",
          icon: <Tag className="w-5 h-5" />,
          title: "Your product list",
          description:
            "Names, sizes, prices and barcodes, all in one tidy list.",
          category: "all",
        },
        {
          id: "06",
          icon: <FileSpreadsheet className="w-5 h-5" />,
          title: "Money record",
          description:
            "Every cedi in and out, written down for good and never edited.",
          category: "all",
        },
        {
          id: "14",
          icon: <Store className="w-5 h-5" />,
          title: "Business setup",
          description:
            "Your shop details, branches, type of business and currency.",
          category: "all",
        },
      ],
    },
    {
      id: "money",
      number: "03",
      title: "Money & Reports",
      tagline: "Instant MoMo settlement, sales audits, and exportable reports.",
      bg: "#07291A", // Night Pine Forest
      cardBg: "bg-[#0E3A25]",
      accentColor: "#F59E0B",
      items: [
        {
          id: "04",
          icon: <Smartphone className="w-5 h-5" />,
          title: "Getting paid",
          description:
            "Accept MoMo and cards. See when money lands in your account.",
          category: "all",
        },
        {
          id: "13",
          icon: <BarChart3 className="w-5 h-5" />,
          title: "Easy reports",
          description:
            "Sales, stock and staff reports you can read and download.",
          category: "all",
        },
        {
          id: "15",
          icon: <CheckCircle2 className="w-5 h-5" />,
          title: "Getting verified",
          description:
            "Upload your licences and papers so you're ready to receive payments.",
          category: "all",
        },
        {
          id: "11",
          icon: <Eye className="w-5 h-5" />,
          title: "Activity history",
          description:
            "A permanent list of every important action, and who did it.",
          category: "all",
        },
      ],
    },
    {
      id: "team",
      number: "04",
      title: "Staff & Controls",
      tagline: "Role permissions, manager overrides, and future helper tools.",
      bg: "#0C2E1F", // Midnight Spruce Forest
      cardBg: "bg-[#133F2B]",
      accentColor: "#EA580C",
      items: [
        {
          id: "08",
          icon: <Lock className="w-5 h-5" />,
          title: "Safe sign-in",
          description:
            "Fingerprint or face sign-in, extra codes, and control over who sees what.",
          category: "all",
        },
        {
          id: "09",
          icon: <Users className="w-5 h-5" />,
          title: "Your staff",
          description:
            "Add workers, give them jobs, track their shifts and activity.",
          category: "all",
        },
        {
          id: "10",
          icon: <Handshake className="w-5 h-5" />,
          title: "Second okay",
          description:
            "Big refunds and price changes wait for a manager to approve.",
          category: "all",
        },
        {
          id: "coming-next",
          icon: <Milestone className="w-5 h-5" />,
          title: "Even more on the way",
          description:
            "Online shop, customer list, WhatsApp orders, reminders and a smart helper.",
          category: "coming_soon",
          badge: "Roadmap",
        },
      ],
    },
  ];

  const tabs: { key: FilterTab; label: string }[] = [
    { key: "all", label: "Available now" },
    { key: "coming_soon", label: "Coming soon" },
    { key: "smart_helper", label: "Smart helper (later)" },
  ];

  const canGoPrev = currentSectionIndex > 0;
  const canGoNext = currentSectionIndex < sections.length - 1;

  const handlePrev = () => {
    if (canGoPrev) {
      setDirection(-1);
      setCurrentSectionIndex((prev) => prev - 1);
    }
  };

  const handleNext = () => {
    if (canGoNext) {
      setDirection(1);
      setCurrentSectionIndex((prev) => prev + 1);
    }
  };

  const handleSelectSection = (index: number) => {
    if (index === currentSectionIndex) return;
    setDirection(index > currentSectionIndex ? 1 : -1);
    setCurrentSectionIndex(index);
  };

  const currentSection = sections[currentSectionIndex];
  const prevSection = canGoPrev ? sections[currentSectionIndex - 1] : null;
  const nextSection = canGoNext ? sections[currentSectionIndex + 1] : null;

  // Filter items in the current section based on the top filter tab
  const visibleItems = currentSection.items.filter((item) => {
    if (activeTab === "all") return true;
    if (activeTab === "coming_soon")
      return item.category === "coming_soon" || item.id === "coming-next";
    if (activeTab === "smart_helper")
      return item.id === "coming-next" || item.id === "02" || item.id === "12";
    return true;
  });

  // Slide & card entrance variants with stagger
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: shouldReduceMotion ? 0 : 0.04,
        delayChildren: 0.02,
      },
    },
    exit: {
      opacity: 0,
      transition: { duration: 0.15 },
    },
  };

  const cardVariants = {
    hidden: (dir: number) => ({
      x: shouldReduceMotion ? 0 : dir > 0 ? 32 : -32,
      opacity: 0,
      scale: shouldReduceMotion ? 1 : 0.97,
    }),
    visible: {
      x: 0,
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.28,
        ease: EASINGS.easeOut,
      },
    },
    exit: (dir: number) => ({
      x: shouldReduceMotion ? 0 : dir > 0 ? -28 : 28,
      opacity: 0,
      scale: shouldReduceMotion ? 1 : 0.97,
      transition: {
        duration: 0.18,
        ease: EASINGS.easeOut,
      },
    }),
  };

  return (
    <motion.section
      id="features"
      animate={{ backgroundColor: currentSection.bg }}
      transition={{ duration: 0.55, ease: EASINGS.easeOut }}
      className="scroll-mt-24 py-20 md:py-28 text-[#FAF7F2] relative overflow-hidden"
    >
      {/* Subtle Ambient Radial Highlight that blends with the active section accent */}
      <motion.div
        key={currentSection.id}
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.18 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.6 }}
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background: `radial-gradient(ellipse 60% 40% at 50% 35%, ${currentSection.accentColor}18, transparent 70%)`,
        }}
        aria-hidden="true"
      />

      <div className="mx-auto max-w-7xl px-6 lg:px-12 relative z-10">
        {/* Section Header — Preserved completely */}
        <motion.div
          initial={{
            opacity: 0,
            transform: shouldReduceMotion
              ? "translateY(0)"
              : "translateY(16px)",
          }}
          whileInView={{ opacity: 1, transform: "translateY(0)" }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.5, ease: EASINGS.easeOut }}
          className="max-w-3xl mb-12"
        >
          <div className="text-[13px] font-bold tracking-[0.12em] uppercase text-[#EA580C] mb-4">
            Built For How Ghana Sells
          </div>
          <h2 className="text-4xl sm:text-5xl lg:text-[56px] font-extrabold tracking-tight leading-[1.05] text-[#FAF7F2]">
            Turn on what you need.{" "}
            <span className="text-[#EA580C]">Add the rest later.</span>
          </h2>
          <p className="mt-5 text-base sm:text-lg text-[#FAF7F2]/60 leading-relaxed">
            Every part of Shikaly does one job well. Start with selling today,
            switch on more as your business grows.
          </p>

          {/* Filter Pill Tabs — Preserved completely */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-8">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`relative px-4 py-2 rounded-full text-sm font-bold transition-colors cursor-pointer select-none ${
                    isActive
                      ? "bg-[#EA580C] text-white shadow-sm"
                      : "bg-white/10 text-[#FAF7F2] ring-1 ring-white/15 hover:bg-white/15"
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="featureFilterPill"
                      className="absolute inset-0 rounded-full bg-[#EA580C]"
                      transition={
                        shouldReduceMotion ? { duration: 0 } : SPRINGS.snappy
                      }
                      style={{ zIndex: 0 }}
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Section Slider Container with Left and Right Vertical Rails */}
        <div className="relative mt-12">
          {/* Top Pagination & Category Indicators */}
          <div className="flex items-center justify-between pb-6 border-b border-white/10 mb-8">
            <div className="flex items-center gap-3">
              <motion.span
                layout
                animate={{ backgroundColor: currentSection.accentColor }}
                transition={{ duration: 0.4 }}
                className="px-3 py-1 rounded-full text-white text-xs font-mono font-bold shadow-sm"
              >
                {currentSection.number} /{" "}
                {sections.length.toString().padStart(2, "0")}
              </motion.span>
              <AnimatePresence mode="wait">
                <motion.span
                  key={currentSection.title}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="text-xl sm:text-2xl font-extrabold text-white tracking-tight"
                >
                  {currentSection.title}
                </motion.span>
              </AnimatePresence>
              <span className="hidden md:inline text-sm text-[#FAF7F2]/50 font-medium">
                · {currentSection.tagline}
              </span>
            </div>

            {/* Quick Segment Jump Bar */}
            <div className="hidden sm:flex items-center gap-2">
              {sections.map((sec, idx) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => handleSelectSection(idx)}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    idx === currentSectionIndex
                      ? "w-9 bg-[#EA580C]"
                      : "w-2.5 bg-white/20 hover:bg-white/40"
                  }`}
                  aria-label={`Jump to ${sec.title}`}
                />
              ))}
            </div>
          </div>

          {/* 3-Column Layout: Left Rail + Center Grid + Right Rail */}
          <div className="flex items-stretch gap-4 sm:gap-6">
            {/* ─── Left Side Rail (Rotated 90° in white) ─── */}
            <div className="hidden md:flex w-16 lg:w-20 shrink-0">
              <motion.button
                whileTap={canGoPrev ? BUTTON_PRESS : {}}
                whileHover={canGoPrev && !shouldReduceMotion ? { x: -3 } : {}}
                transition={{ duration: 0.16, ease: EASINGS.easeOut }}
                type="button"
                onClick={handlePrev}
                disabled={!canGoPrev}
                className={`group relative w-full rounded-3xl p-3.5 flex flex-col items-center justify-between transition-all select-none min-h-115 ${
                  canGoPrev
                    ? "bg-white/4 ring-1 ring-white/15 hover:bg-white/8 hover:ring-white/30 cursor-pointer text-white shadow-sm"
                    : "bg-white/1.5 ring-1 ring-white/5 opacity-20 cursor-not-allowed text-white/30"
                }`}
                aria-label={
                  canGoPrev
                    ? `Previous: ${prevSection?.title}`
                    : "At first section"
                }
              >
                {/* Arrow Top */}
                <div className="shrink-0 pt-1">
                  <div
                    className={`size-10 rounded-full flex items-center justify-center transition-all ${
                      canGoPrev
                        ? "bg-white/10 text-white group-hover:bg-[#EA580C] group-hover:-translate-y-0.5 shadow-sm"
                        : "bg-transparent text-white/30"
                    }`}
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </div>
                </div>

                {/* 90° Rotated Text in White (Centered with flex-1 and safe margin) */}
                <div className="flex-1 flex items-center justify-center my-4 min-h-0">
                  <div className="[writing-mode:vertical-rl] rotate-180 flex items-center gap-2.5">
                    <span className="text-[11px] font-mono font-bold text-[#EA580C]">
                      {prevSection?.number || "—"}
                    </span>
                    <span className="text-xs font-bold uppercase tracking-wider text-white whitespace-nowrap group-hover:text-white transition-colors">
                      {prevSection ? prevSection.title : "Start"}
                    </span>
                  </div>
                </div>

                {/* Bottom hint */}
                <div className="shrink-0 pb-1 text-[10px] font-mono font-medium text-white/40 uppercase tracking-widest">
                  {canGoPrev ? "Prev" : ""}
                </div>
              </motion.button>
            </div>

            {/* ─── Center 2x2 Feature Grid ─── */}
            <div className="flex-1 min-w-0">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={`${currentSection.id}-${activeTab}`}
                  custom={direction}
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                >
                  {visibleItems.length > 0 ? (
                    visibleItems.map((item) => (
                      <motion.div
                        key={item.id}
                        custom={direction}
                        variants={cardVariants}
                        whileHover={
                          shouldReduceMotion
                            ? {}
                            : { transform: "translateY(-3px)" }
                        }
                        transition={{
                          duration: 0.16,
                          ease: EASINGS.easeOut,
                        }}
                        className={`group flex flex-col justify-between rounded-3xl p-6 ${currentSection.cardBg} ring-1 ring-white/10 hover:ring-white/20 transition cursor-default min-h-52 shadow-sm`}
                      >
                        <div>
                          {/* Top row: Icon + optional badge */}
                          <div className="flex items-center justify-between mb-4">
                            <div className="size-11 rounded-2xl bg-[#EA580C] text-white flex items-center justify-center shadow-sm">
                              {item.icon}
                            </div>
                            {item.badge && (
                              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/10 ring-1 ring-white/15 text-[#FAF7F2]">
                                {item.badge}
                              </span>
                            )}
                          </div>

                          <h3 className="text-lg font-bold tracking-tight text-[#FAF7F2] flex items-center gap-1.5 mb-2">
                            {item.title}
                            <ArrowUpRight className="w-3.5 h-3.5 text-[#FAF7F2]/40 opacity-0 group-hover:opacity-100 transition-opacity" />
                          </h3>
                          <p className="text-sm text-[#FAF7F2]/70 leading-relaxed">
                            {item.description}
                          </p>
                        </div>

                        <div className="pt-4 border-t border-white/5 flex items-center justify-between text-xs text-[#FAF7F2]/40 font-mono">
                          <span>SHIKALY · {currentSection.number}</span>
                          <span className="text-[#EA580C] font-bold group-hover:translate-x-1 transition-transform">
                            Details →
                          </span>
                        </div>
                      </motion.div>
                    ))
                  ) : (
                    <div className="col-span-full py-16 text-center text-[#FAF7F2]/60 bg-white/2 rounded-3xl ring-1 ring-white/5">
                      No features in this category for the selected filter.
                      Switch to &quot;Available now&quot; to see all tools.
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Mobile Prev / Next Toolbar */}
              <div className="flex md:hidden items-center justify-between gap-3 pt-6 mt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={!canGoPrev}
                  className={`inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs font-bold transition-all ${
                    canGoPrev
                      ? "bg-white/10 text-white ring-1 ring-white/20 hover:bg-white/20 active:scale-95"
                      : "bg-white/5 text-white/30 opacity-40 cursor-not-allowed"
                  }`}
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{prevSection ? prevSection.title : "Start"}</span>
                </button>

                <div className="text-xs font-mono font-bold text-white/60">
                  {currentSection.number} / 04
                </div>

                <button
                  type="button"
                  onClick={handleNext}
                  disabled={!canGoNext}
                  className={`inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs font-bold transition-all ${
                    canGoNext
                      ? "bg-[#EA580C] text-white hover:bg-[#D04A08] active:scale-95"
                      : "bg-white/5 text-white/30 opacity-40 cursor-not-allowed"
                  }`}
                >
                  <span>{nextSection ? nextSection.title : "End"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* ─── Right Side Rail (Rotated 90° in white) ─── */}
            <div className="hidden md:flex w-16 lg:w-20 shrink-0">
              <motion.button
                whileTap={canGoNext ? BUTTON_PRESS : {}}
                whileHover={canGoNext && !shouldReduceMotion ? { x: 3 } : {}}
                transition={{ duration: 0.16, ease: EASINGS.easeOut }}
                type="button"
                onClick={handleNext}
                disabled={!canGoNext}
                className={`group relative w-full rounded-3xl p-3.5 flex flex-col items-center justify-between transition-all select-none min-h-115 ${
                  canGoNext
                    ? "bg-white/4 ring-1 ring-white/15 hover:bg-white/8 hover:ring-white/30 cursor-pointer text-white shadow-sm"
                    : "bg-white/1.5 ring-1 ring-white/5 opacity-20 cursor-not-allowed text-white/30"
                }`}
                aria-label={
                  canGoNext ? `Next: ${nextSection?.title}` : "At last section"
                }
              >
                {/* Top hint */}
                <div className="shrink-0 pt-1 text-[10px] font-mono font-medium text-white/40 uppercase tracking-widest">
                  {canGoNext ? "Next" : ""}
                </div>

                {/* 90° Rotated Text in White (Centered with flex-1 and safe margin) */}
                <div className="flex-1 flex items-center justify-center my-4 min-h-0">
                  <div className="[writing-mode:vertical-rl] rotate-180 flex items-center gap-2.5">
                    <span className="text-[11px] font-mono font-bold text-[#EA580C]">
                      {nextSection?.number || "—"}
                    </span>
                    <span className="text-xs font-bold uppercase tracking-wider text-white whitespace-nowrap group-hover:text-white transition-colors">
                      {nextSection ? nextSection.title : "End"}
                    </span>
                  </div>
                </div>

                {/* Arrow Bottom */}
                <div className="shrink-0 pb-1">
                  <div
                    className={`size-10 rounded-full flex items-center justify-center transition-all ${
                      canGoNext
                        ? "bg-white/10 text-white group-hover:bg-[#EA580C] group-hover:translate-y-0.5 shadow-sm"
                        : "bg-transparent text-white/30"
                    }`}
                  >
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
