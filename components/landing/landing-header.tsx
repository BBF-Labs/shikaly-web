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

  return (
    <header className="sticky top-0 z-50 w-full bg-[#FAF7F2]/90 backdrop-blur-md transition-all">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-12">
        {/* Brand Logo */}
        <BrandLockup size="md" />

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-9 text-[15px] font-semibold text-[#343534]">
          <a
            href="#features"
            className="transition-colors hover:text-[#EA580C]"
          >
            Features
          </a>
          <a
            href="#pricing"
            className="transition-colors hover:text-[#EA580C]"
          >
            Pricing
          </a>
          <a
            href="#about"
            className="transition-colors hover:text-[#EA580C]"
          >
            About
          </a>
          <a
            href="#contact"
            className="transition-colors hover:text-[#EA580C]"
          >
            Contact
          </a>
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-7">
          <Link
            href="/login"
            className="text-[15px] font-semibold text-[#141514] hover:text-[#EA580C] transition-colors"
          >
            Sign in
          </Link>
          <motion.div whileTap={BUTTON_PRESS}>
            <a
              href="#contact"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#181918] px-6 py-2.5 text-[14px] font-bold text-white transition-colors hover:bg-[#2A2B2A] shadow-sm"
            >
              <span>Book a demo</span>
              <span className="text-sm font-normal">↗</span>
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
            className="p-2 text-[#141514] hover:text-[#EA580C] cursor-pointer"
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
            className="overflow-hidden md:hidden border-b border-black/5 bg-[#FAF7F2] px-6 py-6 space-y-4"
          >
            <nav className="flex flex-col gap-4 text-base font-semibold text-[#343534]">
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="hover:text-[#EA580C]"
              >
                Features
              </a>
              <a
                href="#pricing"
                onClick={() => setMobileMenuOpen(false)}
                className="hover:text-[#EA580C]"
              >
                Pricing
              </a>
              <a
                href="#about"
                onClick={() => setMobileMenuOpen(false)}
                className="hover:text-[#EA580C]"
              >
                About
              </a>
              <a
                href="#contact"
                onClick={() => setMobileMenuOpen(false)}
                className="hover:text-[#EA580C]"
              >
                Contact
              </a>
            </nav>
            <div className="pt-4 border-t border-black/5 flex flex-col gap-3">
              <Link
                href="/signup"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center rounded-full bg-[#EA580C] py-3 text-sm font-bold text-white shadow-sm"
              >
                Start free pilot →
              </Link>
              <a
                href="#contact"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center rounded-full bg-[#181918] py-3 text-sm font-bold text-white"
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
