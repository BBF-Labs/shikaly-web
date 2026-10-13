"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { BrandLockup } from "@/components/layout/brand-lockup";
import { PasswordInput } from "@/components/ui/password-input";

export default function SignupPage() {
  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const passwordStrength = React.useMemo(() => {
    if (!password) return { percentage: 0, label: "", color: "text-gray-400", strokeColor: "#e5e7eb" };
    let score = 0;
    if (password.length >= 6) score += 20;
    if (password.length >= 10) score += 20;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 20;
    if (/\d/.test(password)) score += 20;
    if (/[^a-zA-Z0-9]/.test(password)) score += 20;

    if (score <= 40) {
      return { percentage: score, label: "Weak", color: "text-rose-500", strokeColor: "#f43f5e" };
    } else if (score <= 75) {
      return { percentage: score, label: "Medium", color: "text-amber-500", strokeColor: "#f59e0b" };
    } else {
      return { percentage: score, label: "Strong", color: "text-emerald-600", strokeColor: "#10b981" };
    }
  }, [password]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim()) {
      setError("Please enter your name.");
      return;
    }

    if (!businessName.trim()) {
      setError("Please enter your business name.");
      return;
    }

    if (!emailOrPhone.trim()) {
      setError("Please enter your email or phone number.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setIsSuccess(true);
    }, 700);
  };

  return (
    <div className="min-h-screen w-full bg-[#e8ecef] p-2 sm:p-3 lg:p-3.5 flex items-center justify-center font-sans antialiased text-gray-900 select-none box-border">
      {/* Viewport-Locked Window Container on Desktop, Adaptive on Mobile */}
      <div className="w-full min-h-[92vh] lg:h-[94vh] max-w-6xl bg-white rounded-2xl sm:rounded-3xl shadow-sm p-2 sm:p-2.5 flex flex-col lg:flex-row items-stretch gap-4 lg:gap-0 border border-gray-200/50">
        
        {/* LEFT SECTION: Contained Hero Banner on Mobile, Full-Height on Desktop */}
        <div className="lg:w-1/2 w-full h-48 sm:h-64 lg:h-full rounded-xl sm:rounded-2xl overflow-hidden relative flex flex-col justify-between p-5 sm:p-8 lg:p-10 bg-[#f4f6f8] shrink-0">
          {/* Direct Asset */}
          <img
            src="/login_hero.jpg"
            alt="Shikaly Smart Inventory Terminal"
            className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
          />

          {/* Clean legibility gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-white/70 via-transparent to-white/90 pointer-events-none" />

          {/* Top Left: Logo */}
          <div className="relative z-10 flex items-center">
            <BrandLockup wordmark size="md" priority />
          </div>

          {/* Bottom Left: Editorial Serif Title */}
          <div className="relative z-10 max-w-md pt-4 lg:pt-8">
            <h2 className="text-xl sm:text-2xl lg:text-[36px] font-serif font-bold text-gray-950 tracking-tight leading-[1.15]">
              One Click Away from<br className="hidden sm:inline" /> Complete Store Control
            </h2>
          </div>
        </div>

        {/* RIGHT SECTION: Pure Light Mode Authentication Form */}
        <div className="lg:w-1/2 w-full overflow-y-auto no-scrollbar flex flex-col justify-center items-center px-4 sm:px-12 lg:px-16 py-6 lg:py-8">
          <div className="w-full max-w-[420px] my-auto">
            {/* Title & Subtitle */}
            <div className="mb-5">
              <h1 className="text-2xl sm:text-[28px] font-serif font-bold text-gray-900 tracking-tight leading-tight">
                Create Account
              </h1>
              <p className="text-xs text-gray-500 mt-1">
                You are few moments away from getting started!
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-3.5 p-3 rounded-xl bg-rose-50 text-rose-600 text-xs flex items-center gap-2 font-medium border border-rose-200">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {isSuccess ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center">
                <div className="w-12 h-12 bg-emerald-600 text-white rounded-full flex items-center justify-center mx-auto mb-3 font-bold text-lg shadow-sm">
                  ✓
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-1">
                  Account Created!
                </h3>
                <p className="text-xs text-gray-600 mb-4">
                  Welcome to Shikaly. You can now access your business terminal.
                </p>
                <Link
                  href="/login"
                  className="inline-block w-full bg-[#e8650a] hover:bg-[#d85805] text-white py-2.5 rounded-xl font-bold text-xs transition-colors shadow-md shadow-[#e8650a]/20"
                >
                  Proceed to Sign In
                </Link>
              </div>
            ) : (
              /* Form */
              <form onSubmit={handleSubmit} className="space-y-3">
                {/* Your Name Input */}
                <div>
                  <label className="block text-xs font-semibold text-gray-800 mb-1">
                    Your name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ama Mensah"
                    autoComplete="name"
                    className="w-full bg-[#2525250b] hover:bg-[#ffede0] focus:bg-[#fff4ec] border-0 rounded-lg sm:rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-gray-900 placeholder:text-gray-400/80 focus:outline-none focus:ring-2 focus:ring-[#e8650a]/25 transition-all font-medium"
                    required
                  />
                </div>

                {/* Business Name Input */}
                <div>
                  <label className="block text-xs font-semibold text-gray-800 mb-1">
                    Business name
                  </label>
                  <input
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="Mensah Pharmacy"
                    className="w-full bg-[#2525250b] hover:bg-[#ffede0] focus:bg-[#fff4ec] border-0 rounded-lg sm:rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-gray-900 placeholder:text-gray-400/80 focus:outline-none focus:ring-2 focus:ring-[#e8650a]/25 transition-all font-medium"
                    required
                  />
                </div>

                {/* Email or Phone Input */}
                <div>
                  <label className="block text-xs font-semibold text-gray-800 mb-1">
                    Email or phone
                  </label>
                  <input
                    type="text"
                    value={emailOrPhone}
                    onChange={(e) => setEmailOrPhone(e.target.value)}
                    placeholder="+233 24 000 0000"
                    autoComplete="username"
                    className="w-full bg-[#2525250b] hover:bg-[#ffede0] focus:bg-[#fff4ec] border-0 rounded-lg sm:rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-gray-900 placeholder:text-gray-400/80 focus:outline-none focus:ring-2 focus:ring-[#e8650a]/25 transition-all font-medium"
                    required
                  />
                </div>

                {/* Password Input with Inline Circular Percentage Meter and Show/Hide toggle */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-gray-800">
                      Password
                    </label>
                    {password.length > 0 && (
                      <span className={`text-[11px] font-bold ${passwordStrength.color} transition-colors`}>
                        {passwordStrength.label}
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <PasswordInput
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      autoComplete="new-password"
                      className="w-full bg-[#2525250b] hover:bg-[#ffede0] focus:bg-[#fff4ec] border-0 rounded-lg sm:rounded-xl pl-3.5 pr-20 py-2.5 text-xs sm:text-sm text-gray-900 placeholder:text-gray-400/80 focus:outline-none focus:ring-2 focus:ring-[#e8650a]/25 transition-all font-medium"
                      required
                    />
                    {/* Circular Strength Percentage Ring (only appears when typing) */}
                    {password.length > 0 && (
                      <div
                        className="absolute right-10 top-1/2 -translate-y-1/2 flex items-center justify-center w-7 h-7 select-none pointer-events-none"
                        title={`Password strength: ${passwordStrength.label} (${passwordStrength.percentage}%)`}
                      >
                        <svg className="w-7 h-7 -rotate-90" viewBox="0 0 28 28">
                          <circle cx="14" cy="14" r="11" stroke="#ffedd5" strokeWidth="2.5" fill="transparent" />
                          <circle
                            cx="14" cy="14" r="11"
                            stroke={passwordStrength.strokeColor}
                            strokeWidth="2.5"
                            strokeDasharray={69.12}
                            strokeDashoffset={69.12 - (passwordStrength.percentage / 100) * 69.12}
                            strokeLinecap="round"
                            fill="transparent"
                            className="transition-all duration-300 ease-out"
                          />
                        </svg>
                        <span className={`absolute text-[8px] font-black tracking-tighter ${passwordStrength.color}`}>
                          {passwordStrength.percentage}%
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Terms */}
                <p className="text-[10.5px] text-gray-500 leading-normal pt-0.5">
                  By signing up, you accept Shikaly{" "}
                  <span className="font-bold text-gray-900 underline cursor-pointer">privacy policy</span>{" "}
                  and{" "}
                  <span className="font-bold text-gray-900 underline cursor-pointer">terms of service</span>.
                </p>

                {/* Primary Action Button (Brand Orange) */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 rounded-lg sm:rounded-xl bg-[#e8650a] hover:bg-[#d85805] active:bg-[#c94e02] text-white font-semibold text-xs sm:text-sm transition-all shadow-lg shadow-[#e8650a]/25 cursor-pointer disabled:opacity-50 mt-1 flex items-center justify-center gap-1.5"
                >
                  <span>{isLoading ? "Creating account..." : "Create account"}</span>
                  <span className="font-bold">→</span>
                </button>
              </form>
            )}

            {/* Bottom Footer Note */}
            <div className="mt-5 text-center text-xs text-gray-500">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-bold text-[#e8650a] hover:underline cursor-pointer ml-0.5"
              >
                Log In
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
