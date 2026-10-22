"use client";

import React, { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Mail, Phone, MapPin, CheckCircle2, Check } from "lucide-react";
import { EASINGS, BUTTON_PRESS } from "@/lib";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ContactSection() {
  const shouldReduceMotion = useReducedMotion();
  const [name, setName] = useState("Ama Mensah");
  const [phone, setPhone] = useState("+233 59 983 5538");
  const [email, setEmail] = useState("ama@pharmacy.com.gh");
  const [businessType, setBusinessType] = useState("Pharmacy");
  const [shopsCount, setShopsCount] = useState("2–5");
  const [preferWhatsApp, setPreferWhatsApp] = useState(true);
  const [notes, setNotes] = useState(
    "Selling without internet and tracking expiry dates",
  );
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <section
      id="contact"
      className="scroll-mt-24 py-20 sm:py-28 bg-[#181918] text-white relative ring-1 ring-white/10"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Narrative & Direct Contacts */}
          <motion.div
            initial={{
              opacity: 0,
              transform: shouldReduceMotion
                ? "translateY(0)"
                : "translateY(16px)",
            }}
            whileInView={{ opacity: 1, transform: "translateY(0)" }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.45, ease: EASINGS.easeOut }}
            className="lg:col-span-5 space-y-8"
          >
            {/* Live Eyebrow Pill */}
            <div className="inline-flex items-center gap-2 rounded-full bg-[#202120] ring-1 ring-white/10 px-4 py-1.5 text-[13px] font-bold text-[#EA580C]">
              <span>✦ Say hello</span>
            </div>

            {/* Editorial Headline */}
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.05]">
              See Shikaly
              <br />
              working in
              <br />
              <span className="text-[#EA580C]">your shop.</span>
            </h2>

            <p className="text-base sm:text-lg text-gray-300 leading-relaxed max-w-md">
              A friendly 30-minute chat with our team in Accra. We&apos;ll show
              you selling, working without internet, getting paid and managing
              staff, all set up for your kind of business.
            </p>

            {/* Tactile Value Highlights */}
            <div className="space-y-3 pt-1 text-sm text-gray-200">
              <div className="flex items-center gap-3">
                <div className="size-8 rounded-xl bg-[#0F5132] text-white flex items-center justify-center shrink-0">
                  <Check className="size-4 text-white" />
                </div>
                <span className="font-medium">
                  Personal walkthrough tailored to your inventory
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="size-8 rounded-xl bg-[#0F5132] text-white flex items-center justify-center shrink-0">
                  <Check className="size-4 text-white" />
                </div>
                <span className="font-medium">
                  Full offline checkout &amp; MoMo settlement test
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="size-8 rounded-xl bg-[#0F5132] text-white flex items-center justify-center shrink-0">
                  <Check className="size-4 text-white" />
                </div>
                <span className="font-medium">
                  Accra-based local engineering · Zero pressure
                </span>
              </div>
            </div>

            {/* Direct Contact Pills */}
            <div className="space-y-3 pt-2">
              <motion.a
                whileTap={BUTTON_PRESS}
                whileHover={
                  shouldReduceMotion ? {} : { transform: "translateY(-2px)" }
                }
                transition={{ duration: 0.16, ease: EASINGS.easeOut }}
                href="mailto:akwaaba@shikaly.app"
                className="inline-flex items-center gap-3 rounded-full bg-[#202120] ring-1 ring-white/10 px-6 py-3.5 text-sm font-bold text-white hover:bg-[#282928] transition-all"
              >
                <Mail className="w-4 h-4 text-[#EA580C]" />
                <span>akwaaba@shikaly.app</span>
              </motion.a>

              <div className="block">
                <motion.a
                  whileTap={BUTTON_PRESS}
                  whileHover={
                    shouldReduceMotion ? {} : { transform: "translateY(-2px)" }
                  }
                  transition={{ duration: 0.16, ease: EASINGS.easeOut }}
                  href="tel:+233599835538"
                  className="inline-flex items-center gap-3 rounded-full bg-[#202120] ring-1 ring-white/10 px-6 py-3.5 text-sm font-bold text-white hover:bg-[#282928] transition-all"
                >
                  <Phone className="w-4 h-4 text-[#EA580C]" />
                  <span>+233 59 983 5538</span>
                </motion.a>
              </div>

              <div className="block">
                <div className="inline-flex items-center gap-3 rounded-full bg-[#202120] ring-1 ring-white/10 px-6 py-3.5 text-sm font-bold text-white">
                  <MapPin className="w-4 h-4 text-[#EA580C]" />
                  <span>Accra, Ghana</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Solid Tactile Form Card */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{
                opacity: 0,
                transform: shouldReduceMotion
                  ? "translateY(0)"
                  : "translateY(16px)",
              }}
              whileInView={{ opacity: 1, transform: "translateY(0)" }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, ease: EASINGS.easeOut }}
              className="rounded-3xl sm:rounded-[32px] bg-[#202120] p-8 sm:p-10 lg:p-12 ring-1 ring-white/10 shadow-sm"
            >
              <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-2">
                Book a demo
              </h3>
              <p className="text-xs sm:text-sm text-gray-300 mb-6">
                Tell us about your business and we&apos;ll set up a tailored
                walkthrough.
              </p>

              <AnimatePresence mode="wait">
                {submitted ? (
                  <motion.div
                    key="success"
                    initial={{
                      opacity: 0,
                      transform: shouldReduceMotion
                        ? "scale(1)"
                        : "scale(0.96)",
                    }}
                    animate={{ opacity: 1, transform: "scale(1)" }}
                    exit={{
                      opacity: 0,
                      transform: shouldReduceMotion
                        ? "scale(1)"
                        : "scale(0.96)",
                    }}
                    transition={{ duration: 0.25, ease: EASINGS.easeOut }}
                    className="py-12 text-center space-y-4"
                  >
                    <div className="size-14 rounded-2xl bg-[#0F5132] text-white flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-7 h-7" />
                    </div>
                    <h4 className="text-xl font-extrabold text-white">
                      Demo request received!
                    </h4>
                    <p className="text-sm text-gray-300 max-w-sm mx-auto">
                      Thank you, {name}. Our team in Accra will reach out to{" "}
                      <strong className="text-white">{phone}</strong>{" "}
                      {preferWhatsApp ? "via WhatsApp" : "by phone"} within one
                      working day.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="text-xs font-bold text-[#EA580C] hover:underline pt-2 cursor-pointer"
                    >
                      Edit details or book another
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={handleSubmit}
                    className="space-y-4"
                  >
                    {/* Your name & Phone row */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <Label className="block text-xs font-extrabold text-white mb-1.5">
                          Your name
                        </Label>
                        <Input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          required
                          className="h-12 w-full rounded-2xl bg-[#141514] px-4 text-sm font-medium text-white border-white/10 focus-visible:ring-2 focus-visible:ring-[#EA580C] focus-visible:border-[#EA580C] transition-all placeholder:text-gray-500"
                        />
                      </div>

                      <div>
                        <Label className="block text-xs font-extrabold text-white mb-1.5">
                          Phone
                        </Label>
                        <Input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          required
                          className="h-12 w-full rounded-2xl bg-[#141514] px-4 text-sm font-medium text-white border-white/10 focus-visible:ring-2 focus-visible:ring-[#EA580C] focus-visible:border-[#EA580C] transition-all placeholder:text-gray-500"
                        />
                      </div>
                    </div>

                    {/* Email */}
                    <div>
                      <Label className="block text-xs font-extrabold text-white mb-1.5">
                        Email
                      </Label>
                      <Input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="h-12 w-full rounded-2xl bg-[#141514] px-4 text-sm font-medium text-white border-white/10 focus-visible:ring-2 focus-visible:ring-[#EA580C] focus-visible:border-[#EA580C] transition-all placeholder:text-gray-500"
                      />
                    </div>

                    {/* 2-col dropdowns using library Select */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <Label className="block text-xs font-extrabold text-white mb-1.5">
                          What kind of business?
                        </Label>
                        <Select
                          value={businessType}
                          onValueChange={(val) => val && setBusinessType(val)}
                        >
                          <SelectTrigger className="h-12 rounded-2xl bg-[#141514] px-4 text-sm font-medium text-white border-white/10 hover:bg-[#1a1b1a] focus-visible:border-[#EA580C] focus-visible:shadow-[3px_3px_0_#EA580C] transition-all">
                            <SelectValue placeholder="Select business" />
                          </SelectTrigger>
                          <SelectContent className="bg-[#141514] border-white/10 text-white">
                            {[
                              "Pharmacy",
                              "Supermarket",
                              "Retail Boutique",
                              "Student / Campus Hustle",
                              "Social Seller (WhatsApp / Snapchat / IG)",
                              "Hardware / Electricals",
                              "Wholesale Distributor",
                              "Restaurant / Cafe",
                            ].map((type) => (
                              <SelectItem
                                key={type}
                                value={type}
                                className="text-white hover:bg-white/10 focus:bg-white/10"
                              >
                                {type}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label className="block text-xs font-extrabold text-white mb-1.5">
                          How many shops?
                        </Label>
                        <Select
                          value={shopsCount}
                          onValueChange={(val) => val && setShopsCount(val)}
                        >
                          <SelectTrigger className="h-12 rounded-2xl bg-[#141514] px-4 text-sm font-medium text-white border-white/10 hover:bg-[#1a1b1a] focus-visible:border-[#EA580C] focus-visible:shadow-[3px_3px_0_#EA580C] transition-all">
                            <SelectValue placeholder="Number of shops" />
                          </SelectTrigger>
                          <SelectContent className="bg-[#141514] border-white/10 text-white">
                            {[
                              {
                                val: "0 (Online / Social selling only)",
                                lbl: "0 (Online / Social only)",
                              },
                              { val: "1", lbl: "1 shop" },
                              { val: "2–5", lbl: "2–5" },
                              { val: "6–10", lbl: "6–10" },
                              { val: "10+", lbl: "10+" },
                            ].map((opt) => (
                              <SelectItem
                                key={opt.val}
                                value={opt.val}
                                className="text-white hover:bg-white/10 focus:bg-white/10"
                              >
                                {opt.lbl}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {/* Textarea */}
                    <div>
                      <label className="block text-xs font-extrabold text-white mb-1.5">
                        What would you like to see?
                      </label>
                      <textarea
                        rows={3}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="w-full rounded-2xl bg-[#141514] px-4 py-3 text-sm font-medium text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-[#EA580C] transition-all placeholder:text-gray-500 resize-none"
                      />
                    </div>

                    {/* WhatsApp Preference Checkbox */}
                    <div className="pt-1">
                      <label className="flex items-center gap-2.5 text-xs font-semibold text-gray-200 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={preferWhatsApp}
                          onChange={(e) => setPreferWhatsApp(e.target.checked)}
                          className="h-4 w-4 rounded border-gray-600 bg-[#141514] text-[#EA580C] focus:ring-[#EA580C] cursor-pointer accent-[#EA580C]"
                        />
                        <span>
                          Prefer to connect with our team on WhatsApp instead of
                          a direct phone call
                        </span>
                      </label>
                    </div>

                    {/* Submit Button */}
                    <div className="pt-2">
                      <motion.button
                        whileTap={BUTTON_PRESS}
                        whileHover={
                          shouldReduceMotion
                            ? {}
                            : { transform: "translateY(-1px)" }
                        }
                        type="submit"
                        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#EA580C] py-4 text-base font-bold text-white hover:bg-[#D04A08] transition-all cursor-pointer"
                      >
                        <span>Request my demo</span>
                        <span>→</span>
                      </motion.button>
                      <p className="text-center text-xs text-gray-400 mt-3">
                        We&apos;ll get back to you within one working day.
                      </p>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
