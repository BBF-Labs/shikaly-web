"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  User,
  ShieldCheck,
  Laptop,
  ExternalLink,
  Sliders,
  Users,
  Eye,
  Fingerprint,
  Smartphone,
  MessageSquare,
  Plus,
} from "lucide-react";
import { BrandLockup } from "@/components/layout";
import { EASINGS, BUTTON_PRESS } from "@/lib";

export default function SecuritySettingsPage() {
  const shouldReduceMotion = useReducedMotion();
  const [sessions, setSessions] = useState([
    {
      id: "1",
      device: "Chrome on Mac · This device",
      place: "Accra, GH",
      lastUsed: "Now",
      isCurrent: true,
    },
    {
      id: "2",
      device: "Shikaly Desktop · Till 2",
      place: "Osu Branch",
      lastUsed: "12 min ago",
      isCurrent: false,
    },
    {
      id: "3",
      device: "Shikaly app · Android",
      place: "Kumasi, GH",
      lastUsed: "Yesterday, 18:42",
      isCurrent: false,
    },
    {
      id: "4",
      device: "Qz · Safari on iPhone",
      place: "Accra, GH",
      lastUsed: "2 days ago",
      isCurrent: false,
    },
  ]);

  const handleSignOutOther = (id: string) => {
    setSessions(sessions.filter((s) => s.id !== id));
  };

  const handleSignOutAllOthers = () => {
    setSessions(sessions.filter((s) => s.isCurrent));
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] font-sans antialiased text-[#141514] flex">
      {/* Sidebar Navigation */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between border-r border-black/5 bg-[#FAF7F2] p-8">
        <div className="space-y-8">
          {/* Logo */}
          <BrandLockup size="md" href="/" />

          {/* MY ACCOUNT Section */}
          <div>
            <div className="text-[11px] font-black uppercase tracking-wider text-[#888888] mb-3">
              My Account
            </div>
            <nav className="space-y-1.5 text-sm font-bold">
              <Link
                href="/profile" // *
                className="flex items-center gap-3 px-4 py-2.5 rounded-full text-[#555655] hover:bg-black/5 transition-colors"
              >
                <User className="w-4 h-4" />
                <span>Profile</span>
              </Link>
              <div className="flex items-center gap-3 px-4 py-2.5 rounded-full bg-[#181918] text-white">
                <ShieldCheck className="w-4 h-4 text-white" />
                <span>Security</span>
              </div>
              <Link
                href="/devices" // *
                className="flex items-center gap-3 px-4 py-2.5 rounded-full text-[#555655] hover:bg-black/5 transition-colors"
              >
                <Laptop className="w-4 h-4" />
                <span>Devices</span>
              </Link>
              <Link
                href="/apps" // *
                className="flex items-center gap-3 px-4 py-2.5 rounded-full text-[#555655] hover:bg-black/5 transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Other BetaForge apps</span>
              </Link>
            </nav>
          </div>

          {/* MY BUSINESS Section */}
          <div>
            <div className="text-[11px] font-black uppercase tracking-wider text-[#888888] mb-3">
              My Business
            </div>
            <nav className="space-y-1.5 text-sm font-bold">
              <Link
                href="/permissions" // *
                className="flex items-center gap-3 px-4 py-2.5 rounded-full text-[#555655] hover:bg-black/5 transition-colors"
              >
                <Sliders className="w-4 h-4" />
                <span>Who can do what</span>
              </Link>
              <Link
                href="/staff" // *
                className="flex items-center gap-3 px-4 py-2.5 rounded-full text-[#555655] hover:bg-black/5 transition-colors"
              >
                <Users className="w-4 h-4" />
                <span>Staff</span>
              </Link>
              <Link
                href="/activity" // *
                className="flex items-center gap-3 px-4 py-2.5 rounded-full text-[#555655] hover:bg-black/5 transition-colors"
              >
                <Eye className="w-4 h-4" />
                <span>Activity history</span>
              </Link>
            </nav>
          </div>
        </div>

        <div className="text-xs text-[#888888]">
          © 2026 BetaForge Labs
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 sm:p-10 lg:p-14 max-w-6xl overflow-y-auto">
        {/* Mobile Header */}
        <div className="lg:hidden mb-6 flex items-center justify-between">
          <BrandLockup size="sm" href="/" />
          <Link
            href="/"
            className="text-xs font-bold text-[#EA580C] hover:underline"
          >
            ← Back home
          </Link>
        </div>

        {/* Page Title */}
        <motion.div
          initial={{ opacity: 0, transform: shouldReduceMotion ? "translateY(0)" : "translateY(12px)" }}
          animate={{ opacity: 1, transform: "translateY(0)" }}
          transition={{ duration: 0.4, ease: EASINGS.easeOut }}
          className="mb-8"
        >
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#141514]">
            Keeping your account safe
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#555655]">
            Choose how you sign in to Shikaly and every BetaForge app.
          </p>
        </motion.div>

        {/* Top 3 Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 items-stretch">
          
          {/* Card 1: Passkeys */}
          <motion.div
            initial={{ opacity: 0, transform: shouldReduceMotion ? "translateY(0)" : "translateY(14px)" }}
            animate={{ opacity: 1, transform: "translateY(0)" }}
            transition={{ duration: 0.4, delay: 0.05, ease: EASINGS.easeOut }}
            className="rounded-3xl bg-white p-7 shadow-sm border border-black/5 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Fingerprint className="w-5 h-5 text-[#EA580C]" />
                  <h2 className="text-lg font-extrabold text-[#141514]">
                    Passkeys
                  </h2>
                </div>
                <span className="rounded-full bg-[#D4F4E4] px-3 py-0.5 text-xs font-bold text-[#0D6832]">
                  2 active
                </span>
              </div>
              <p className="text-xs text-[#666666] mb-4">
                Sign in with your passkeys
              </p>

              <div className="space-y-2 mb-4">
                <div className="rounded-2xl bg-[#F6F4F0] px-4 py-2.5 text-xs font-bold text-[#141514] flex items-center gap-2">
                  <Laptop className="w-3.5 h-3.5 text-[#555655]" />
                  <span>MacBook Pro · Touch ID</span>
                </div>
                <div className="rounded-2xl bg-[#F6F4F0] px-4 py-2.5 text-xs font-bold text-[#141514] flex items-center gap-2">
                  <Laptop className="w-3.5 h-3.5 text-[#555655]" />
                  <span>MacBook Pro · Touch ID</span>
                </div>
                <div className="rounded-2xl bg-[#F6F4F0] px-4 py-2.5 text-xs font-bold text-[#141514] flex items-center gap-2">
                  <Smartphone className="w-3.5 h-3.5 text-[#555655]" />
                  <span>Pixel 8 · Screen lock</span>
                </div>
              </div>
            </div>

            <button className="inline-flex items-center gap-1.5 text-xs font-bold text-[#EA580C] hover:underline cursor-pointer">
              <Plus className="w-3.5 h-3.5" />
              <span>Add another device</span>
            </button>
          </motion.div>

          {/* Card 2: Code app */}
          <motion.div
            initial={{ opacity: 0, transform: shouldReduceMotion ? "translateY(0)" : "translateY(14px)" }}
            animate={{ opacity: 1, transform: "translateY(0)" }}
            transition={{ duration: 0.4, delay: 0.1, ease: EASINGS.easeOut }}
            className="rounded-3xl bg-white p-7 shadow-sm border border-black/5 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-md border border-[#EA580C] text-[11px] font-black text-[#EA580C]">
                    1
                  </span>
                  <h2 className="text-lg font-extrabold text-[#141514]">
                    Code app
                  </h2>
                </div>
                <span className="rounded-full bg-[#D4F4E4] px-3 py-0.5 text-xs font-bold text-[#0D6832]">
                  On
                </span>
              </div>
              <p className="text-xs text-[#666666] leading-relaxed mb-4">
                Owners and managers need this. A fresh code appears every 30
                seconds.
              </p>

              <div className="text-xs text-[#888888] font-medium mb-4">
                Turned on 3 Oct 2026
              </div>
            </div>

            <div className="space-y-2">
              <motion.button
                whileTap={BUTTON_PRESS}
                className="w-full rounded-full bg-[#181918] py-3 text-xs font-bold text-white shadow-sm hover:bg-[#2A2B2A] transition-colors cursor-pointer"
              >
                Set up again
              </motion.button>
              <button className="w-full text-center text-xs font-bold text-[#DC2626] hover:underline cursor-pointer">
                Turn off (needs an extra check)
              </button>
            </div>
          </motion.div>

          {/* Card 3: Backup codes */}
          <motion.div
            initial={{ opacity: 0, transform: shouldReduceMotion ? "translateY(0)" : "translateY(14px)" }}
            animate={{ opacity: 1, transform: "translateY(0)" }}
            transition={{ duration: 0.4, delay: 0.15, ease: EASINGS.easeOut }}
            className="rounded-3xl bg-[#FDE7D1] p-7 shadow-sm flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-[#EA580C]" />
                  <h2 className="text-lg font-extrabold text-[#141514]">
                    Backup codes
                  </h2>
                </div>
                <span className="rounded-full bg-white px-3 py-0.5 text-xs font-bold text-[#141514]">
                  7 of 10
                </span>
              </div>
              <p className="text-xs text-[#555655] leading-relaxed mb-6">
                One-time codes for when you don&apos;t have your phone with you.
              </p>

              <div className="font-mono text-sm tracking-wider font-extrabold text-[#141514] mb-8">
                ••••-••••  ••••-••••  ••••-••••
              </div>
            </div>

            <motion.button
              whileTap={BUTTON_PRESS}
              className="w-full rounded-full border border-[#141514] bg-transparent py-3 text-xs font-bold text-[#141514] hover:bg-black/5 transition-colors cursor-pointer"
            >
              Make a new set
            </motion.button>
          </motion.div>

        </div>

        {/* Bottom Card: Where you're signed in */}
        <motion.div
          initial={{ opacity: 0, transform: shouldReduceMotion ? "translateY(0)" : "translateY(14px)" }}
          animate={{ opacity: 1, transform: "translateY(0)" }}
          transition={{ duration: 0.4, delay: 0.2, ease: EASINGS.easeOut }}
          className="rounded-3xl bg-white p-7 sm:p-8 shadow-sm border border-black/5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2">
                <Laptop className="w-4 h-4 text-[#EA580C]" />
                <h3 className="text-lg font-extrabold text-[#141514]">
                  Where you&apos;re signed in
                </h3>
              </div>
              <p className="text-xs text-[#666666] mt-0.5">
                Sign out of any device you don&apos;t recognise.
              </p>
            </div>

            <motion.button
              whileTap={BUTTON_PRESS}
              onClick={handleSignOutAllOthers}
              className="inline-flex items-center justify-center rounded-full bg-[#FFEAEA] px-5 py-2.5 text-xs font-bold text-[#991B1B] hover:bg-[#FED7D7] transition-colors cursor-pointer self-start sm:self-auto"
            >
              Sign out everywhere else
            </motion.button>
          </div>

          {/* Sessions Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-black/5 text-[#888888] font-bold">
                  <th className="pb-3 font-bold">Device</th>
                  <th className="pb-3 font-bold">Place</th>
                  <th className="pb-3 font-bold">Last used</th>
                  <th className="pb-3 font-bold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5 font-medium text-[#141514]">
                <AnimatePresence mode="popLayout">
                  {sessions.map((s) => (
                    <motion.tr
                      key={s.id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2, ease: EASINGS.easeOut }}
                      className="hover:bg-[#FAF8F5] transition-colors"
                    >
                      <td className="py-4 font-bold">{s.device}</td>
                      <td className="py-4 text-[#555655]">{s.place}</td>
                      <td className="py-4 text-[#555655]">{s.lastUsed}</td>
                      <td className="py-4 text-right">
                        {s.isCurrent ? (
                          <span className="font-bold text-[#0D6832]">Current</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSignOutOther(s.id)}
                            className="font-bold text-[#EA580C] hover:underline cursor-pointer"
                          >
                            Sign out
                          </button>
                        )}
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
