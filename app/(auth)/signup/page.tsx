"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { BrandLockup } from "@/components/layout/brand-lockup";
import { EASINGS, BUTTON_PRESS } from "@/lib/motion";

export default function SignupPage() {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const [name, setName] = useState("Ama Mensah");
  const [businessName, setBusinessName] = useState("Mensah Pharmacy");
  const [emailOrPhone, setEmailOrPhone] = useState("+233 24 000 0000");
  const [password, setPassword] = useState("••••••••••••");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Advance to confirmation / 2FA check step
    setTimeout(() => {
      setLoading(false);
      router.push("/verify");
    }, 400);
  };

  return (
    <div className="min-h-screen w-full bg-[#FAF7F2] p-4 sm:p-6 lg:p-10 flex items-center justify-center font-sans antialiased text-[#141514]">
      {/* Outer Card Container */}
      <div className="w-full max-w-6xl min-h-160 lg:min-h-180 bg-transparent flex flex-col lg:flex-row items-stretch gap-6 lg:gap-10">
        
        {/* LEFT COLUMN: Deep Forest Green Hero Card */}
        <motion.div
          initial={{
            opacity: 0,
            transform: shouldReduceMotion ? "translateY(0)" : "translateY(16px)",
          }}
          animate={{ opacity: 1, transform: "translateY(0)" }}
          transition={{ duration: 0.5, ease: EASINGS.easeOut }}
          className="lg:w-1/2 w-full rounded-[36px] bg-[#144A3C] p-8 sm:p-12 lg:p-14 text-white flex flex-col justify-between shadow-xl shadow-[#144A3C]/10 min-h-95 lg:min-h-170"
        >
          {/* Top Logo */}
          <div className="flex items-center">
            <BrandLockup inverse size="md" href="/" />
          </div>

          {/* Middle Content */}
          <div className="my-auto py-8 space-y-6">
            <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-[#FDE7D1] mb-2">
              <span>✦</span>
              <span>Step 1 of 3</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.12]">
              Set up your business in minutes.
            </h2>

            {/* Steps Pills Indicator */}
            <div className="space-y-3 pt-4 max-w-md">
              {/* Step 1 - Active */}
              <div className="flex items-center gap-3.5 rounded-full bg-white px-5 py-3.5 text-[#141514] shadow-sm">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EA580C] text-xs font-black text-white">
                  1
                </span>
                <span className="text-sm font-extrabold">Create your account</span>
              </div>

              {/* Step 2 - Upcoming */}
              <div className="flex items-center gap-3.5 rounded-full bg-[#113E32] px-5 py-3.5 text-white/75">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1A5243] text-xs font-bold text-white/80">
                  2
                </span>
                <span className="text-sm font-semibold">Confirm your email or phone</span>
              </div>

              {/* Step 3 - Upcoming */}
              <div className="flex items-center gap-3.5 rounded-full bg-[#113E32] px-5 py-3.5 text-white/75">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1A5243] text-xs font-bold text-white/80">
                  3
                </span>
                <span className="text-sm font-semibold">
                  Add fingerprint sign-in or a code app
                </span>
              </div>
            </div>
          </div>

          {/* Bottom Copyright */}
          <div className="text-xs text-white/75 font-medium">
            © 2026 BetaForge Labs
          </div>
        </motion.div>

        {/* RIGHT COLUMN: Sign Up Form */}
        <motion.div
          initial={{
            opacity: 0,
            transform: shouldReduceMotion ? "translateY(0)" : "translateY(16px)",
          }}
          animate={{ opacity: 1, transform: "translateY(0)" }}
          transition={{ duration: 0.5, delay: 0.08, ease: EASINGS.easeOut }}
          className="lg:w-1/2 w-full flex flex-col justify-between px-2 sm:px-6 lg:px-10 py-4 lg:py-6"
        >
          <div className="w-full max-w-md mx-auto my-auto space-y-5">
            
            {/* Header */}
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#141514] flex items-center gap-2">
                <span>Create your account</span>
                <span className="text-[#EA580C] text-2xl">✦</span>
              </h1>
              <p className="mt-2 text-sm sm:text-base text-[#555655]">
                One account works across all BetaForge apps.
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Your name */}
              <div>
                <label className="block text-xs font-bold text-[#141514] mb-1.5">
                  Your name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ama Mensah"
                  required
                  className="w-full rounded-2xl bg-[#F6F4F0] px-4 py-3.5 text-sm font-medium text-[#141514] border-0 focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 transition-all placeholder:text-[#888888]"
                />
              </div>

              {/* Business name */}
              <div>
                <label className="block text-xs font-bold text-[#141514] mb-1.5">
                  Business name
                </label>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="Mensah Pharmacy"
                  required
                  className="w-full rounded-2xl bg-[#F6F4F0] px-4 py-3.5 text-sm font-medium text-[#141514] border-0 focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 transition-all placeholder:text-[#888888]"
                />
              </div>

              {/* Email or phone */}
              <div>
                <label className="block text-xs font-bold text-[#141514] mb-1.5">
                  Email or phone
                </label>
                <input
                  type="text"
                  value={emailOrPhone}
                  onChange={(e) => setEmailOrPhone(e.target.value)}
                  placeholder="+233 24 000 0000"
                  required
                  className="w-full rounded-2xl bg-[#F6F4F0] px-4 py-3.5 text-sm font-medium text-[#141514] border-0 focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 transition-all placeholder:text-[#888888]"
                />
              </div>

              {/* Password with strength bar */}
              <div>
                <label className="block text-xs font-bold text-[#141514] mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  className="w-full rounded-2xl bg-[#F6F4F0] px-4 py-3.5 text-sm font-medium text-[#141514] border-0 focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 transition-all placeholder:text-[#888888]"
                />

                {/* Password strength indicators */}
                <div className="mt-2.5 flex items-center justify-between gap-3">
                  <div className="flex flex-1 items-center gap-1.5">
                    <div className="h-1 flex-1 rounded-full bg-[#0D6832]" />
                    <div className="h-1 flex-1 rounded-full bg-[#0D6832]" />
                    <div className="h-1 flex-1 rounded-full bg-[#0D6832]" />
                  </div>
                  <span className="text-xs font-bold text-[#0D6832]">
                    Strong password
                  </span>
                </div>
              </div>

              {/* Terms & Privacy */}
              <p className="text-xs text-[#777877] leading-relaxed pt-1">
                By continuing you agree to the Terms and Privacy Policy.
                We&apos;ll send you a code to confirm it&apos;s you.
              </p>

              {/* Submit Button */}
              <div className="pt-2">
                <motion.button
                  whileTap={BUTTON_PRESS}
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#EA580C] py-4 text-sm font-bold text-white shadow-sm hover:bg-[#D04A08] transition-colors cursor-pointer disabled:opacity-50"
                >
                  <span>{loading ? "Creating..." : "Create account"}</span>
                  <span>→</span>
                </motion.button>
              </div>
            </form>

            {/* Sign In Link */}
            <div className="text-center text-xs sm:text-sm text-[#555655] pt-2">
              Already have a BetaForge account?{" "}
              <Link
                href="/login"
                className="font-bold text-[#EA580C] hover:underline ml-1"
              >
                Sign in
              </Link>
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
}
