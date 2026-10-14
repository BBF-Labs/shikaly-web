"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { BrandLockup } from "@/components/layout/brand-lockup";
import { Menu, X } from "lucide-react";
import { EASINGS, BUTTON_PRESS } from "@/lib/motion";

export function LandingHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const navLinks = [
    { label: "Features", href: "#features" },
    { label: "Industries", href: "#industry" },
    { label: "Calculator", href: "#calculator" },
    { label: "Pricing", href: "#pricing" },
    { label: "About", href: "#about" },
    { label: "Contact", href: "#contact" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full h-18 bg-[#FAF7F2]/90 backdrop-blur-xl border-b border-[#E5DFD3]/70">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-6 lg:px-12">
        {/* Brand Logo */}
        <BrandLockup size="md" />

        {/* Desktop Nav Links — Pill hover states */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="rounded-full px-3 py-2 text-[15px] font-semibold text-[#141514] transition-colors hover:bg-[#F3EDE4]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-5">
          <Link
            href="/login"
            className="text-[15px] font-semibold text-[#141514] transition-colors hover:text-[#444544]"
          >
            Sign in
          </Link>
          <motion.div whileTap={BUTTON_PRESS}>
            <a
              href="#contact"
              className="pressable inline-flex items-center gap-1.5 rounded-full bg-[#141514] px-5 min-h-11 text-[15px] font-bold text-white transition-colors hover:bg-[#2A2B2A]"
            >
              <span>Book demo</span>
              <span className="text-xs font-normal">↗</span>
            </a>
          </motion.div>
        </div>

        {/* Mobile menu trigger */}
        <div className="flex md:hidden items-center gap-4">
          <Link
            href="/login"
            className="text-sm font-semibold text-[#141514]"
          >
            Sign in
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="pressable p-2 text-[#141514] cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.22,
              ease: EASINGS.easeOut,
            }}
            className="overflow-hidden md:hidden border-b border-[#E5DFD3]/70 bg-[#FAF7F2] px-6 py-6 space-y-4"
          >
            <nav className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-2xl px-4 py-3 text-base font-semibold text-[#141514] transition-colors hover:bg-[#F3EDE4]"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="pt-4 border-t border-[#E5DFD3] flex flex-col gap-3">
              <Link
                href="/signup"
                onClick={() => setMobileMenuOpen(false)}
                className="pressable w-full text-center rounded-full bg-[#EA580C] py-3.5 text-sm font-bold text-white"
              >
                Start free pilot →
              </Link>
              <a
                href="#contact"
                onClick={() => setMobileMenuOpen(false)}
                className="pressable w-full text-center rounded-full bg-[#141514] py-3.5 text-sm font-bold text-white"
              >
                Book a demo ↗
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
