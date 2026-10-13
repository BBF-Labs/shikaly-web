"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { Lock, Fingerprint, KeyRound, AlertTriangle } from "lucide-react";
import { BrandLockup } from "@/components/layout/brand-lockup";
import { EASINGS, SPRINGS, BUTTON_PRESS } from "@/lib/motion";

export default function VerifyPage() {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const [otp, setOtp] = useState(["4", "8", "1", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    // Auto-focus the 4th box if 4, 8, 1 are prefilled
    inputRefs.current[3]?.focus();
  }, []);

  const handleChange = (index: number, value: string) => {
    if (value.length > 1) {
      value = value.slice(-1);
    }
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto advance
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      router.push("/security");
    }, 400);
  };

  return (
    <div className="relative min-h-screen w-full bg-[#FAF7F2] p-6 lg:p-10 flex flex-col justify-between font-sans antialiased text-[#141514] overflow-hidden">
      {/* Decorative ambient background glows */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.7 }}
        transition={{ duration: 0.8 }}
        className="pointer-events-none absolute -top-20 -right-20 h-125 w-125 rounded-full bg-[#FDE7D1] opacity-70 blur-3xl"
        aria-hidden="true"
      />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.6 }}
        transition={{ duration: 0.8, delay: 0.1 }}
        className="pointer-events-none absolute -bottom-24 -left-20 h-112.5 w-112.5 rounded-full bg-[#DDF5EB] opacity-60 blur-3xl"
        aria-hidden="true"
      />

      {/* Top Header */}
      <header className="relative z-10">
        <BrandLockup size="md" href="/" />
      </header>

      {/* Main Center Content */}
      <main className="relative z-10 my-auto py-8 flex flex-col items-center justify-center">
        {/* Verification Card */}
        <motion.div
          initial={{
            opacity: 0,
            transform: shouldReduceMotion ? "scale(1)" : "scale(0.96) translateY(12px)",
          }}
          animate={{
            opacity: 1,
            transform: "scale(1) translateY(0px)",
          }}
          transition={shouldReduceMotion ? { duration: 0.3 } : SPRINGS.card}
          className="w-full max-w-md rounded-[32px] bg-white p-8 sm:p-10 shadow-xl shadow-black/5 border border-black/5 text-center"
        >
          {/* Lock Icon */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.3, ease: EASINGS.easeOut }}
            className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFEAE8] text-[#EA580C]"
          >
            <Lock className="w-7 h-7" />
          </motion.div>

          {/* Title & Subtitle */}
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#141514] mb-2">
            One more quick check
          </h1>
          <p className="text-sm text-[#555655] mb-8 leading-relaxed">
            Type the 6-number code from your code app to finish signing in.
          </p>

          <form onSubmit={handleSubmit}>
            {/* 6 OTP Input Boxes */}
            <div className="flex items-center justify-center gap-2 sm:gap-3 mb-6">
              {otp.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    inputRefs.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  className={`h-14 w-12 sm:h-16 sm:w-14 rounded-2xl text-center text-2xl font-extrabold transition-all border-2 ${
                    digit
                      ? "border-[#EA580C] bg-[#FFF8F3] text-[#141514]"
                      : "border-black/10 bg-[#F6F4F0] text-[#141514] focus:border-[#EA580C] focus:bg-white"
                  } focus:outline-none`}
                />
              ))}
            </div>

            {/* Check and continue Button */}
            <motion.button
              whileTap={BUTTON_PRESS}
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#EA580C] py-4 text-sm font-bold text-white shadow-sm hover:bg-[#D04A08] transition-colors cursor-pointer disabled:opacity-50 mb-6"
            >
              <span>{loading ? "Verifying..." : "Check and continue"}</span>
              <span>→</span>
            </motion.button>
          </form>

          {/* Or try another way */}
          <div className="text-xs font-semibold text-[#777877] mb-4">
            or try another way
          </div>

          {/* Alternative buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            <motion.button
              whileTap={BUTTON_PRESS}
              type="button"
              onClick={() => router.push("/security")}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#141514] bg-white py-3 px-4 text-xs sm:text-sm font-bold text-[#141514] hover:bg-black/5 transition-colors cursor-pointer"
            >
              <Fingerprint className="w-4 h-4 text-[#141514]" />
              <span>Use fingerprint</span>
            </motion.button>
            <motion.button
              whileTap={BUTTON_PRESS}
              type="button"
              onClick={() => router.push("/security")}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#141514] bg-white py-3 px-4 text-xs sm:text-sm font-bold text-[#141514] hover:bg-black/5 transition-colors cursor-pointer"
            >
              <KeyRound className="w-4 h-4 text-[#141514]" />
              <span>Use a backup code</span>
            </motion.button>
          </div>

          {/* Help link */}
          <div className="text-xs text-[#555655]">
            Lost your phone and backup codes?{" "}
            <Link
              href="/#contact"
              className="font-bold text-[#EA580C] hover:underline"
            >
              Get help getting back in
            </Link>
          </div>
        </motion.div>

        {/* Warning Alert Banner */}
        <motion.div
          initial={{ opacity: 0, transform: shouldReduceMotion ? "translateY(0)" : "translateY(10px)" }}
          animate={{ opacity: 1, transform: "translateY(0)" }}
          transition={{ delay: 0.2, duration: 0.4, ease: EASINGS.easeOut }}
          className="mt-6 flex items-center gap-2.5 rounded-2xl bg-[#FFEAEA] px-5 py-3 text-xs sm:text-sm font-semibold text-[#991B1B] border border-[#FCA5A5]/40 max-w-md w-full"
        >
          <AlertTriangle className="w-4 h-4 shrink-0 text-[#DC2626]" />
          <span>Too many wrong tries will pause sign-in on this account for a while.</span>
        </motion.div>
      </main>
    </div>
  );
}
