"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { Store, ArrowLeft } from "lucide-react";
import { BrandLockup } from "@/components/layout/brand-lockup";
import { SPRINGS, BUTTON_PRESS } from "@/lib/motion";

export default function CashierPinLoginPage() {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const [pin, setPin] = useState("");

  const handleDigit = (digit: string) => {
    if (pin.length < 4) {
      const next = pin + digit;
      setPin(next);
      if (next.length === 4) {
        setTimeout(() => {
          router.push("/security");
        }, 300);
      }
    }
  };

  const handleBackspace = () => {
    setPin(pin.slice(0, -1));
  };

  return (
    <div className="min-h-screen w-full bg-[#FAF7F2] p-6 flex flex-col justify-between font-sans antialiased text-[#141514]">
      <header className="flex items-center justify-between">
        <BrandLockup size="md" href="/" />
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#EA580C] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to email sign in</span>
        </Link>
      </header>

      <main className="my-auto py-8 flex flex-col items-center justify-center">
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
          className="w-full max-w-sm rounded-[32px] bg-white p-8 shadow-xl shadow-black/5 border border-black/5 text-center"
        >
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DDF5EB] text-[#0D6832]">
            <Store className="w-7 h-7" />
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-[#141514] mb-1">
            Cashier PIN Sign In
          </h1>
          <p className="text-xs text-[#555655] mb-6">
            Enter your 4-digit till PIN to unlock this register.
          </p>

          {/* PIN Indicators */}
          <div className="flex items-center justify-center gap-4 mb-8">
            {[0, 1, 2, 3].map((idx) => {
              const filled = pin.length > idx;
              return (
                <motion.div
                  key={idx}
                  animate={
                    filled
                      ? { scale: [1, 1.25, 1.1] }
                      : { scale: 1 }
                  }
                  transition={{ duration: 0.18 }}
                  className={`h-4 w-4 rounded-full transition-colors ${
                    filled ? "bg-[#EA580C]" : "bg-[#E5E5E5]"
                  }`}
                />
              );
            })}
          </div>

          {/* Number Pad */}
          <div className="grid grid-cols-3 gap-3">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
              <motion.button
                key={num}
                whileTap={BUTTON_PRESS}
                type="button"
                onClick={() => handleDigit(num)}
                className="h-14 rounded-2xl bg-[#F6F4F0] text-xl font-extrabold text-[#141514] hover:bg-[#EAE7E0] transition-colors cursor-pointer select-none"
              >
                {num}
              </motion.button>
            ))}
            <motion.button
              whileTap={BUTTON_PRESS}
              type="button"
              onClick={() => setPin("")}
              className="h-14 rounded-2xl text-xs font-extrabold text-[#777877] hover:bg-[#F6F4F0] transition-colors cursor-pointer select-none"
            >
              Clear
            </motion.button>
            <motion.button
              whileTap={BUTTON_PRESS}
              type="button"
              onClick={() => handleDigit("0")}
              className="h-14 rounded-2xl bg-[#F6F4F0] text-xl font-extrabold text-[#141514] hover:bg-[#EAE7E0] transition-colors cursor-pointer select-none"
            >
              0
            </motion.button>
            <motion.button
              whileTap={BUTTON_PRESS}
              type="button"
              onClick={handleBackspace}
              className="h-14 rounded-2xl text-xs font-extrabold text-[#EA580C] hover:bg-[#F6F4F0] transition-colors cursor-pointer select-none"
            >
              ⌫
            </motion.button>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
