"use client";

import React, { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Mail, Phone, MapPin, CheckCircle2, MessageSquare } from "lucide-react";
import { EASINGS, BUTTON_PRESS } from "@/lib/motion";

export function ContactSection() {
  const shouldReduceMotion = useReducedMotion();
  const [name, setName] = useState("Ama Mensah");
  const [phone, setPhone] = useState("+233 24 000 0000");
  const [email, setEmail] = useState("ama@pharmacy.com.gh");
  const [businessType, setBusinessType] = useState("Pharmacy");
  const [shopsCount, setShopsCount] = useState("2–5");
  const [preferWhatsApp, setPreferWhatsApp] = useState(true);
  const [notes, setNotes] = useState(
    "Selling without internet and tracking expiry dates"
  );
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <section id="contact" className="scroll-mt-24 py-20 sm:py-28 bg-[#FAF7F2] relative overflow-hidden border-t border-black/5">
      {/* Decorative peach glow blob in bottom left */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 0.6 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="pointer-events-none absolute -bottom-16 -left-20 h-115 w-115 rounded-full bg-[#FDE7D1] opacity-60 blur-3xl"
        aria-hidden="true"
      />

      <div className="mx-auto max-w-7xl px-6 lg:px-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, transform: shouldReduceMotion ? "translateY(0)" : "translateY(16px)" }}
            whileInView={{ opacity: 1, transform: "translateY(0)" }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, ease: EASINGS.easeOut }}
            className="lg:col-span-5 space-y-8"
          >
            <div className="text-xs sm:text-[13px] font-extrabold uppercase tracking-wider text-[#EA580C]">
              ✦ Say hello
            </div>

            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#141514] leading-[1.08]">
              See Shikaly
              <br />
              working in
              <br />
              <span className="text-[#EA580C]">your shop.</span>
            </h2>

            <p className="text-base sm:text-lg text-[#555655] leading-relaxed max-w-md">
              A friendly 30-minute chat with our team in Accra. We&apos;ll show you selling,
              working without internet, getting paid and managing staff, all set up
              for your kind of business.
            </p>

            {/* Contact Pills */}
            <div className="space-y-3 pt-2">
              <motion.a
                whileHover={shouldReduceMotion ? {} : { transform: "translateY(-1px)" }}
                transition={{ duration: 0.16, ease: EASINGS.easeOut }}
                href="mailto:hello@shikaly.com"
                className="inline-flex items-center gap-3 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-[#141514] shadow-sm border border-black/5 hover:bg-black/5 transition-colors"
              >
                <Mail className="w-4 h-4 text-[#EA580C]" />
                <span>hello@shikaly.com</span>
              </motion.a>

              <div className="block">
                <motion.a
                  whileHover={shouldReduceMotion ? {} : { transform: "translateY(-1px)" }}
                  transition={{ duration: 0.16, ease: EASINGS.easeOut }}
                  href="tel:+233300000000"
                  className="inline-flex items-center gap-3 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-[#141514] shadow-sm border border-black/5 hover:bg-black/5 transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#EA580C]" />
                  <span>+233 30 000 0000</span>
                </motion.a>
              </div>

              <div className="block">
                <div className="inline-flex items-center gap-3 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-[#141514] shadow-sm border border-black/5">
                  <MapPin className="w-4 h-4 text-[#EA580C]" />
                  <span>Accra, Ghana</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Book a Demo Form Card */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, transform: shouldReduceMotion ? "translateY(0)" : "translateY(16px)" }}
              whileInView={{ opacity: 1, transform: "translateY(0)" }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, ease: EASINGS.easeOut }}
              className="rounded-[36px] bg-white p-8 sm:p-10 lg:p-12 card-sheen border border-black/5"
            >
              <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#141514] mb-2">
                Book a demo
              </h3>
              <p className="text-xs sm:text-sm text-[#666666] mb-6">
                Tell us about your business and we&apos;ll set up a tailored walkthrough.
              </p>

              <AnimatePresence mode="wait">
                {submitted ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, transform: shouldReduceMotion ? "scale(1)" : "scale(0.96)" }}
                    animate={{ opacity: 1, transform: "scale(1)" }}
                    exit={{ opacity: 0, transform: shouldReduceMotion ? "scale(1)" : "scale(0.96)" }}
                    transition={{ duration: 0.25, ease: EASINGS.easeOut }}
                    className="py-12 text-center space-y-4"
                  >
                    <div className="w-14 h-14 bg-[#DDF5EB] text-[#0D6832] rounded-full flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <h4 className="text-xl font-extrabold text-[#141514]">
                      Demo request received!
                    </h4>
                    <p className="text-sm text-[#555655] max-w-sm mx-auto">
                      Thank you, {name}. Our team in Accra will reach out to{" "}
                      <strong>{phone}</strong> {preferWhatsApp ? "via WhatsApp" : "by phone"} within one working day.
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
                        <label className="block text-xs font-extrabold text-[#141514] mb-1.5">
                          Your name
                        </label>
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          required
                          className="w-full rounded-2xl bg-[#F6F4F0] px-4 py-3 text-sm font-medium text-[#141514] border-0 focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 transition-all placeholder:text-[#999999]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-extrabold text-[#141514] mb-1.5">
                          Phone
                        </label>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          required
                          className="w-full rounded-2xl bg-[#F6F4F0] px-4 py-3 text-sm font-medium text-[#141514] border-0 focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 transition-all placeholder:text-[#999999]"
                        />
                      </div>
                    </div>

                    {/* Email */}
                    <div>
                      <label className="block text-xs font-extrabold text-[#141514] mb-1.5">
                        Email
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="w-full rounded-2xl bg-[#F6F4F0] px-4 py-3 text-sm font-medium text-[#141514] border-0 focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 transition-all placeholder:text-[#999999]"
                      />
                    </div>

                    {/* 2-col dropdowns */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-extrabold text-[#141514] mb-1.5">
                          What kind of business?
                        </label>
                        <select
                          value={businessType}
                          onChange={(e) => setBusinessType(e.target.value)}
                          className="w-full rounded-2xl bg-[#F6F4F0] px-4 py-3 text-sm font-medium text-[#141514] border-0 focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 transition-all cursor-pointer"
                        >
                          <option value="Pharmacy">Pharmacy</option>
                          <option value="Supermarket">Supermarket</option>
                          <option value="Retail Boutique">Retail Boutique</option>
                          <option value="Student / Campus Hustle">Student / Campus Hustle</option>
                          <option value="Social Seller (WhatsApp / Snapchat / IG)">Social Seller (WhatsApp / Snapchat / IG)</option>
                          <option value="Hardware / Electricals">Hardware / Electricals</option>
                          <option value="Wholesale Distributor">Wholesale Distributor</option>
                          <option value="Restaurant / Cafe">Restaurant / Cafe</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-extrabold text-[#141514] mb-1.5">
                          How many shops?
                        </label>
                        <select
                          value={shopsCount}
                          onChange={(e) => setShopsCount(e.target.value)}
                          className="w-full rounded-2xl bg-[#F6F4F0] px-4 py-3 text-sm font-medium text-[#141514] border-0 focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 transition-all cursor-pointer"
                        >
                          <option value="0 (Online / Social selling only)">0 (Online / Social only)</option>
                          <option value="1">1 shop</option>
                          <option value="2–5">2–5</option>
                          <option value="6–10">6–10</option>
                          <option value="10+">10+</option>
                        </select>
                      </div>
                    </div>

                    {/* Textarea */}
                    <div>
                      <label className="block text-xs font-extrabold text-[#141514] mb-1.5">
                        What would you like to see?
                      </label>
                      <textarea
                        rows={3}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="w-full rounded-2xl bg-[#F6F4F0] px-4 py-3 text-sm font-medium text-[#141514] border-0 focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 transition-all placeholder:text-[#999999] resize-none"
                      />
                    </div>

                    {/* WhatsApp Preference Checkbox */}
                    <div className="pt-1">
                      <label className="flex items-center gap-2.5 text-xs font-semibold text-[#141514] cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={preferWhatsApp}
                          onChange={(e) => setPreferWhatsApp(e.target.checked)}
                          className="h-4 w-4 rounded border-gray-300 text-[#EA580C] focus:ring-[#EA580C]/20 cursor-pointer"
                        />
                        <span>Prefer to connect with our team on WhatsApp instead of a direct phone call</span>
                      </label>
                    </div>

                    {/* Submit Button */}
                    <div className="pt-2">
                      <motion.button
                        whileTap={BUTTON_PRESS}
                        type="submit"
                        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#EA580C] py-4 text-base font-bold text-white shadow-sm hover:bg-[#D04A08] transition-colors cursor-pointer"
                      >
                        <span>Request my demo</span>
                        <span>→</span>
                      </motion.button>
                      <p className="text-center text-xs text-[#777877] mt-3">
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
