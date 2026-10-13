"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { Fingerprint, Store } from "lucide-react";
import { BrandLockup } from "@/components/layout/brand-lockup";
import { EASINGS, BUTTON_PRESS } from "@/lib/motion";

export default function LoginPage() {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const [emailOrPhone, setEmailOrPhone] = useState("ama@pharmacy.com.gh");
  const [password, setPassword] = useState("••••••••••••");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate auth transition to 2FA verification step
    setTimeout(() => {
      setLoading(false);
      router.push("/verify");
    }, 400);
  };

  return (
    <div className="min-h-screen w-full bg-[#FAF7F2] p-4 sm:p-6 lg:p-10 flex items-center justify-center font-sans antialiased text-[#141514]">
      {/* Outer Card Container */}
      <div className="w-full max-w-6xl min-h-160 lg:min-h-180 bg-transparent flex flex-col lg:flex-row items-stretch gap-6 lg:gap-10">
        
        {/* LEFT COLUMN: Vibrant Orange Hero Card */}
        <motion.div
          initial={{
            opacity: 0,
            transform: shouldReduceMotion ? "translateY(0)" : "translateY(16px)",
          }}
          animate={{ opacity: 1, transform: "translateY(0)" }}
          transition={{ duration: 0.5, ease: EASINGS.easeOut }}
          className="lg:w-1/2 w-full rounded-[36px] bg-[#EA580C] p-8 sm:p-12 lg:p-14 text-white flex flex-col justify-between shadow-xl shadow-[#EA580C]/10 min-h-95 lg:min-h-170"
        >
          {/* Top Logo */}
          <div className="flex items-center">
            <BrandLockup inverse size="md" href="/" />
          </div>

          {/* Middle Content */}
          <div className="my-auto py-8">
            <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-white/90 mb-4">
              <span>✦</span>
              <span>One account for everything</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.12] mb-5">
              One sign-in for Shikaly, Qz and every BetaForge app.
            </h2>
            <p className="text-sm sm:text-base text-white/90 leading-relaxed font-normal max-w-md">
              Kept safe with fingerprint sign-in, extra codes, and a list of
              every device you&apos;re signed in on.
            </p>
          </div>

          {/* Bottom Copyright */}
          <div className="text-xs text-white/75 font-medium">
            © 2026 BetaForge Labs
          </div>
        </motion.div>

        {/* RIGHT COLUMN: Sign In Form */}
        <motion.div
          initial={{
            opacity: 0,
            transform: shouldReduceMotion ? "translateY(0)" : "translateY(16px)",
          }}
          animate={{ opacity: 1, transform: "translateY(0)" }}
          transition={{ duration: 0.5, delay: 0.08, ease: EASINGS.easeOut }}
          className="lg:w-1/2 w-full flex flex-col justify-between px-2 sm:px-6 lg:px-10 py-4 lg:py-6"
        >
          <div className="w-full max-w-md mx-auto my-auto space-y-6">
            
            {/* Header */}
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#141514]">
                Welcome back
              </h1>
              <p className="mt-2 text-sm sm:text-base text-[#555655]">
                Sign in with your email or phone number.
              </p>
            </div>

            {/* Passkey Button */}
            <div>
              <motion.button
                whileTap={BUTTON_PRESS}
                type="button"
                onClick={() => router.push("/verify")}
                className="w-full inline-flex items-center justify-center gap-2.5 rounded-full bg-[#181918] py-4 px-6 text-sm font-bold text-white shadow-sm hover:bg-[#2A2B2A] transition-colors cursor-pointer"
              >
                <Fingerprint className="w-4 h-4 text-white" />
                <span>Sign in with passkey</span>
              </motion.button>
            </div>

            {/* Divider */}
            <div className="relative flex items-center justify-center">
              <div className="w-full border-t border-black/10" />
              <span className="bg-[#FAF7F2] px-4 text-xs font-medium text-[#777877]">
                or
              </span>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email or Phone */}
              <div>
                <label className="block text-xs font-bold text-[#141514] mb-1.5">
                  Email or phone
                </label>
                <input
                  type="text"
                  value={emailOrPhone}
                  onChange={(e) => setEmailOrPhone(e.target.value)}
                  placeholder="ama@pharmacy.com.gh"
                  required
                  className="w-full rounded-2xl bg-[#F6F4F0] px-4 py-3.5 text-sm font-medium text-[#141514] border-0 focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 transition-all placeholder:text-[#888888]"
                />
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-[#141514]">
                    Password
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-xs font-bold text-[#EA580C] hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  className="w-full rounded-2xl bg-[#F6F4F0] px-4 py-3.5 text-sm font-medium text-[#141514] border-0 focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 transition-all placeholder:text-[#888888]"
                />
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <motion.button
                  whileTap={BUTTON_PRESS}
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#EA580C] py-4 text-sm font-bold text-white shadow-sm hover:bg-[#D04A08] transition-colors cursor-pointer disabled:opacity-50"
                >
                  <span>{loading ? "Checking..." : "Continue"}</span>
                  <span>→</span>
                </motion.button>
              </div>
            </form>

            {/* Cashier Sign In Button */}
            <div>
              <motion.div whileTap={BUTTON_PRESS}>
                <Link
                  href="/login/pin"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#DDF5EB] py-3.5 px-6 text-xs sm:text-sm font-bold text-[#0D6832] hover:bg-[#D0EFE3] transition-colors cursor-pointer"
                >
                  <Store className="w-4 h-4 text-[#0D6832]" />
                  <span>Cashier? Sign in with your PIN on a shop device</span>
                </Link>
              </motion.div>
            </div>

            {/* Sign Up Link */}
            <div className="text-center text-xs sm:text-sm text-[#555655] pt-2">
              New to Shikaly?{" "}
              <Link
                href="/signup"
                className="font-bold text-[#EA580C] hover:underline ml-1"
              >
                Create an account
              </Link>
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
}
