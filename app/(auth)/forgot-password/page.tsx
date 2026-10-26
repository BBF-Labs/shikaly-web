"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Mail, CheckCircle2 } from "lucide-react";
import { BrandLockup } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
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
          <span>Back to sign in</span>
        </Link>
      </header>

      <main className="my-auto py-8 flex flex-col items-center justify-center">
        <div className="w-full max-w-md rounded-[32px] bg-white p-8 sm:p-10 shadow-xl shadow-black/5 border border-black/5 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFEAE8] text-[#EA580C]">
            <Mail className="w-7 h-7" />
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#141514] mb-2">
            Reset your password
          </h1>
          <p className="text-xs sm:text-sm text-[#555655] mb-6">
            Enter your email or registered phone number and we&apos;ll send you a recovery link.
          </p>

          {submitted ? (
            <div className="py-6 space-y-3">
              <div className="w-12 h-12 bg-[#DDF5EB] text-[#0D6832] rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-[#141514]">
                Recovery link sent!
              </p>
              <p className="text-xs text-[#555655]">
                Check your inbox or SMS for instructions to reset your account credentials.
              </p>
              <Link
                href="/login"
                className="inline-block mt-4 text-xs font-bold text-[#EA580C] hover:underline"
              >
                Back to sign in
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-left">
              <div className="space-y-1.5">
                <Label htmlFor="email-input" className="text-xs font-bold text-[#141514]">
                  Email or phone
                </Label>
                <Input
                  id="email-input"
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@yourbusiness.com"
                  required
                  className="bg-[#F6F4F0] border-transparent focus-visible:border-border"
                />
              </div>

              <Button
                type="submit"
                variant="accent"
                size="lg"
                className="w-full rounded-[14px] font-bold"
                arrow
              >
                Send recovery link
              </Button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
