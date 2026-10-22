"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { BrandLockup } from "@/components/layout";
import {
  Building2,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Store,
  X,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLinkItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UserAvatar } from "@/components/dashboard/user-avatar";
import { CountryFlag } from "@/components/ui/country-flag";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { EASINGS, BUTTON_PRESS } from "@/lib";

interface CountryOption {
  code: string;
  name: string;
  flag: string;
}

const COUNTRIES: CountryOption[] = [
  { code: "GH", name: "Ghana", flag: "🇬🇭" },
  { code: "NG", name: "Nigeria", flag: "🇳🇬" },
  { code: "KE", name: "Kenya", flag: "🇰🇪" },
  { code: "ZA", name: "South Africa", flag: "🇿🇦" },
  { code: "GB", name: "United Kingdom", flag: "🇬🇧" },
  { code: "US", name: "United States", flag: "🇺🇸" },
];

export interface LandingHeaderProps {
  isAuthenticated?: boolean;
  user?: {
    name?: string | null;
    email?: string | null;
  } | null;
  onSignOut?: () => void;
}

export function LandingHeader({
  isAuthenticated = false,
  user,
  onSignOut,
}: LandingHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const [countryCode, setCountryCode] = useState<string>("GH");
  const displayName = user?.name || "Merchant Owner";

  useEffect(() => {
    const handle = requestAnimationFrame(() => {
      try {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
        const lang = (navigator.language || "").toUpperCase();
        // Ghana is the primary home market; check explicit regions first
        if (tz.includes("Accra") || lang.endsWith("-GH") || lang === "GH") {
          setCountryCode("GH");
        } else if (tz.includes("Lagos") || lang.endsWith("-NG") || lang === "NG") {
          setCountryCode("NG");
        } else if (tz.includes("Nairobi") || lang.endsWith("-KE") || lang === "KE") {
          setCountryCode("KE");
        } else if (tz.includes("Johannesburg") || lang.endsWith("-ZA") || lang === "ZA") {
          setCountryCode("ZA");
        } else if (tz.includes("London") || lang.endsWith("-GB") || lang === "GB") {
          setCountryCode("GB");
        } else if (
          (tz.includes("America/") || tz.includes("US/")) &&
          (tz.includes("New_York") || tz.includes("Chicago") || tz.includes("Los_Angeles") || lang.endsWith("-US"))
        ) {
          setCountryCode("US");
        } else {
          setCountryCode("GH");
        }
      } catch {
        setCountryCode("GH");
      }
    });
    return () => cancelAnimationFrame(handle);
  }, []);

  const activeCountry =
    COUNTRIES.find((c) => c.code === countryCode) ?? COUNTRIES[0];

  const legalLinks = [
    {
      label: "Terms of Service",
      href: "/terms",
      hint: "The rules for using Shikaly",
    },
    {
      label: "Privacy Policy",
      href: "/privacy",
      hint: "How we handle your data",
    },
  ];

  const navLinks = [
    { label: "Features", href: "/#features" },
    { label: "Pricing", href: "/pricing" },
    { label: "Blog", href: "/blog" },
    { label: "About", href: "/about" },
    { label: "Download", href: "/download" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full h-18 bg-[#FAF7F2]/90 backdrop-blur-xl border-b border-[#E5DFD3]/70">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-6 lg:px-12">
        {/* Brand Logo */}
        <BrandLockup size="md" />

        {/* Desktop Nav Links — Pill hover states */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="rounded-full px-3 py-2 text-[15px] font-semibold text-[#141514] transition-colors hover:bg-[#F3EDE4]"
            >
              {link.label}
            </a>
          ))}
          <Popover>
            <PopoverTrigger
              render={<Link href="/legal" />}
              nativeButton={false}
              openOnHover
              delay={80}
              closeDelay={140}
              className="rounded-full px-3 py-2 text-[15px] font-semibold text-[#141514] outline-none transition-colors hover:bg-[#F3EDE4] data-popup-open:bg-[#F3EDE4]"
            >
              Legal
            </PopoverTrigger>
            <PopoverContent
              align="start"
              sideOffset={8}
              className="w-72 rounded-[1.25rem] border-[1.5px] border-ink bg-white p-2 shadow-[3px_3px_0_var(--ink)]"
            >
              {legalLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex flex-col rounded-xl px-3 py-2.5 transition-all hover:-translate-y-0.5 hover:bg-[#F3EDE4]"
                >
                  <span className="text-sm font-semibold text-[#141514]">
                    {link.label}
                  </span>
                  <span className="text-xs text-[#6b7570]">{link.hint}</span>
                </Link>
              ))}
              <Link
                href="/legal"
                className="mt-1 block rounded-xl px-3 py-2 text-xs font-bold text-[#EA580C] transition-colors hover:bg-[#F3EDE4]"
              >
                All legal information
              </Link>
            </PopoverContent>
          </Popover>
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-4">
          {/* Circular Country Selector with 3D tactile hover effect (No chevron) */}
          <Select
            value={countryCode}
            onValueChange={(val) => {
              if (!val) return;
              setCountryCode(val as string);
              if (typeof window !== "undefined") {
                window.dispatchEvent(
                  new CustomEvent("shikaly:country-change", { detail: val }),
                );
              }
            }}
          >
            <SelectTrigger
              hideChevron
              size="sm"
              className="size-9 rounded-full p-0 flex items-center justify-center border-[1.5px] border-border bg-white shadow-none hover:border-ink hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[3px_3px_0_var(--ink)] active:translate-x-0 active:translate-y-0 active:shadow-none transition-all cursor-pointer dark:bg-card dark:border-border dark:hover:border-foreground dark:hover:shadow-[3px_3px_0_var(--foreground)]"
              aria-label={`Current country: ${activeCountry.name}. Click to change.`}
            >
              <CountryFlag code={countryCode} className="size-6" />
            </SelectTrigger>
            <SelectContent align="end" className="w-60">
              {COUNTRIES.map((c) => (
                <SelectItem
                  key={c.code}
                  value={c.code}
                  className="whitespace-nowrap cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <CountryFlag code={c.code} className="size-4.5 shrink-0" />
                    <span className="font-medium text-xs sm:text-sm whitespace-nowrap">
                      {c.name}
                    </span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                className="size-9.5 rounded-full p-0 flex items-center justify-center border-[1.5px] border-border bg-white shadow-none hover:border-ink hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[3px_3px_0_var(--ink)] active:translate-x-0 active:translate-y-0 active:shadow-none transition-all cursor-pointer dark:bg-card dark:border-border dark:hover:border-foreground dark:hover:shadow-[3px_3px_0_var(--foreground)]"
                aria-label={`Account menu for ${displayName}`}
              >
                <UserAvatar
                  name={displayName}
                  seed={user?.email || displayName}
                  size={32}
                  className="ring-1 ring-black/10 dark:ring-white/20"
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                sideOffset={8}
                className="w-72 p-1.5 rounded-2xl border-[1.5px] border-ink bg-white shadow-[4px_4px_0_var(--ink)] dark:bg-card dark:border-border dark:shadow-[4px_4px_0_var(--foreground)] z-50"
              >
                {/* User identity card */}
                <div className="flex items-center gap-3 p-3 bg-[#FAF7F2] dark:bg-muted/30 rounded-xl mb-1 border border-border/50">
                  <UserAvatar
                    name={displayName}
                    seed={user?.email || displayName}
                    size={38}
                    className="ring-1 ring-black/10 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-charcoal dark:text-foreground">
                      {displayName}
                    </p>
                    {user?.email && (
                      <p className="truncate text-xs text-charcoal-muted dark:text-muted-foreground">
                        {user.email}
                      </p>
                    )}
                    <div className="mt-1">
                      <span className="inline-block rounded-full bg-[#0F5132]/10 px-2 py-0.5 text-[10px] font-bold text-[#0F5132] dark:bg-mint/15 dark:text-mint">
                        Merchant Account
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-0.5">
                  <DropdownMenuLinkItem
                    render={<Link href="/portal" />}
                    className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-sand/70 dark:hover:bg-muted/40 transition-colors"
                  >
                    <div className="flex size-8 items-center justify-center rounded-lg bg-[#EA580C]/10 text-[#EA580C] shrink-0">
                      <Building2 className="size-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-xs text-charcoal dark:text-foreground">
                        Business Portal
                      </div>
                      <div className="text-[10px] text-charcoal-muted dark:text-muted-foreground truncate">
                        Switch or manage your businesses
                      </div>
                    </div>
                    <ChevronRight className="size-3.5 text-stone shrink-0" />
                  </DropdownMenuLinkItem>

                  <DropdownMenuLinkItem
                    render={<Link href="/pos" />}
                    className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-sand/70 dark:hover:bg-muted/40 transition-colors"
                  >
                    <div className="flex size-8 items-center justify-center rounded-lg bg-[#0F5132]/10 text-[#0F5132] shrink-0 dark:bg-mint/15 dark:text-mint">
                      <Store className="size-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-xs text-charcoal dark:text-foreground">
                        Point of Sale (POS)
                      </div>
                      <div className="text-[10px] text-charcoal-muted dark:text-muted-foreground truncate">
                        Launch cash till &amp; scan barcodes
                      </div>
                    </div>
                    <ChevronRight className="size-3.5 text-stone shrink-0" />
                  </DropdownMenuLinkItem>

                  <DropdownMenuLinkItem
                    render={<Link href="/dashboard" />}
                    className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-sand/70 dark:hover:bg-muted/40 transition-colors"
                  >
                    <div className="flex size-8 items-center justify-center rounded-lg bg-[#0F5132]/10 text-[#0F5132] shrink-0 dark:bg-mint/15 dark:text-mint">
                      <LayoutDashboard className="size-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-xs text-charcoal dark:text-foreground">
                        Store Dashboard
                      </div>
                      <div className="text-[10px] text-charcoal-muted dark:text-muted-foreground truncate">
                        Sales, stock, staff &amp; reporting
                      </div>
                    </div>
                    <ChevronRight className="size-3.5 text-stone shrink-0" />
                  </DropdownMenuLinkItem>

                  <DropdownMenuLinkItem
                    render={<Link href="/dashboard/settings" />}
                    className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-sand/70 dark:hover:bg-muted/40 transition-colors"
                  >
                    <div className="flex size-8 items-center justify-center rounded-lg bg-stone/10 text-stone shrink-0">
                      <Settings className="size-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-xs text-charcoal dark:text-foreground">
                        Settings &amp; Subscription
                      </div>
                      <div className="text-[10px] text-charcoal-muted dark:text-muted-foreground truncate">
                        Commercial plans, tax &amp; receipts
                      </div>
                    </div>
                    <ChevronRight className="size-3.5 text-stone shrink-0" />
                  </DropdownMenuLinkItem>
                </div>

                {onSignOut && (
                  <>
                    <div className="my-1.5 h-px bg-border" />
                    <DropdownMenuItem
                      onClick={onSignOut}
                      className="flex items-center gap-2.5 p-2.5 rounded-xl text-[#B91C1C] font-bold text-xs hover:bg-[#B91C1C]/10 cursor-pointer"
                    >
                      <LogOut className="size-4 text-[#B91C1C]" />
                      <span>Sign out</span>
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Link
                href="/login"
                className="text-[15px] font-semibold text-[#141514] transition-colors hover:text-[#444544]"
              >
                Sign in
              </Link>
              <motion.div whileTap={BUTTON_PRESS}>
                <Link
                  href="/#contact"
                  className="pressable inline-flex items-center gap-1.5 rounded-full bg-[#141514] px-5 min-h-11 text-[15px] font-bold text-white transition-colors hover:bg-[#2A2B2A]"
                >
                  <span>Book demo</span>
                  <span className="text-xs font-normal">↗</span>
                </Link>
              </motion.div>
            </>
          )}
        </div>

        {/* Mobile menu trigger */}
        <div className="flex md:hidden items-center gap-3">
          {/* Mobile Country Selector */}
          <Select
            value={countryCode}
            onValueChange={(val) => {
              if (!val) return;
              setCountryCode(val as string);
              if (typeof window !== "undefined") {
                window.dispatchEvent(
                  new CustomEvent("shikaly:country-change", { detail: val }),
                );
              }
            }}
          >
            <SelectTrigger
              hideChevron
              size="sm"
              className="size-8 rounded-full p-0 flex items-center justify-center border-[1.5px] border-border bg-white shadow-none hover:border-ink hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[2px_2px_0_var(--ink)] active:translate-x-0 active:translate-y-0 active:shadow-none transition-all cursor-pointer dark:bg-card"
              aria-label={`Current country: ${activeCountry.name}`}
            >
              <CountryFlag code={countryCode} className="size-5.5" />
            </SelectTrigger>
            <SelectContent align="end" className="w-60">
              {COUNTRIES.map((c) => (
                <SelectItem
                  key={c.code}
                  value={c.code}
                  className="whitespace-nowrap cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <CountryFlag code={c.code} className="size-4.5 shrink-0" />
                    <span className="font-medium text-xs whitespace-nowrap">
                      {c.name}
                    </span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                className="size-8.5 rounded-full p-0 flex items-center justify-center border-[1.5px] border-border bg-white shadow-none hover:border-ink hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[2px_2px_0_var(--ink)] active:translate-x-0 active:translate-y-0 active:shadow-none transition-all cursor-pointer dark:bg-card"
                aria-label={`Account menu for ${displayName}`}
              >
                <UserAvatar
                  name={displayName}
                  seed={user?.email || displayName}
                  size={28}
                  className="ring-1 ring-black/10 dark:ring-white/20"
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                sideOffset={8}
                className="w-68 p-1.5 rounded-2xl border-[1.5px] border-ink bg-white shadow-[4px_4px_0_var(--ink)] dark:bg-card dark:border-border dark:shadow-[4px_4px_0_var(--foreground)] z-50"
              >
                {/* Mobile User identity card */}
                <div className="flex items-center gap-2.5 p-2.5 bg-[#FAF7F2] dark:bg-muted/30 rounded-xl mb-1 border border-border/50">
                  <UserAvatar
                    name={displayName}
                    seed={user?.email || displayName}
                    size={34}
                    className="ring-1 ring-black/10 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-charcoal dark:text-foreground">
                      {displayName}
                    </p>
                    {user?.email && (
                      <p className="truncate text-[11px] text-charcoal-muted dark:text-muted-foreground">
                        {user.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-0.5">
                  <DropdownMenuLinkItem
                    render={<Link href="/portal" />}
                    className="flex items-center gap-2.5 p-2 rounded-xl text-xs font-semibold hover:bg-sand/70 dark:hover:bg-muted/40"
                  >
                    <Building2 className="size-4 text-[#EA580C]" />
                    <span>Business Portal</span>
                  </DropdownMenuLinkItem>

                  <DropdownMenuLinkItem
                    render={<Link href="/pos" />}
                    className="flex items-center gap-2.5 p-2 rounded-xl text-xs font-semibold hover:bg-sand/70 dark:hover:bg-muted/40"
                  >
                    <Store className="size-4 text-[#0F5132]" />
                    <span>Point of Sale (POS)</span>
                  </DropdownMenuLinkItem>

                  <DropdownMenuLinkItem
                    render={<Link href="/dashboard" />}
                    className="flex items-center gap-2.5 p-2 rounded-xl text-xs font-semibold hover:bg-sand/70 dark:hover:bg-muted/40"
                  >
                    <LayoutDashboard className="size-4 text-[#0F5132]" />
                    <span>Store Dashboard</span>
                  </DropdownMenuLinkItem>

                  <DropdownMenuLinkItem
                    render={<Link href="/dashboard/settings" />}
                    className="flex items-center gap-2.5 p-2 rounded-xl text-xs font-semibold hover:bg-sand/70 dark:hover:bg-muted/40"
                  >
                    <Settings className="size-4 text-stone" />
                    <span>Settings &amp; Subscription</span>
                  </DropdownMenuLinkItem>
                </div>

                {onSignOut && (
                  <>
                    <div className="my-1 h-px bg-border" />
                    <DropdownMenuItem
                      onClick={onSignOut}
                      className="flex items-center gap-2 p-2 rounded-xl text-[#B91C1C] font-bold text-xs hover:bg-[#B91C1C]/10 cursor-pointer"
                    >
                      <LogOut className="size-3.5 text-[#B91C1C]" />
                      <span>Sign out</span>
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link
              href="/login"
              className="text-sm font-semibold text-[#141514]"
            >
              Sign in
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="pressable p-2 text-[#141514] cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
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
            className="overflow-hidden md:hidden border-b border-[#E5DFD3]/70 bg-[#FAF7F2] px-6 py-6 space-y-4"
          >
            <nav className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-2xl px-4 py-3 text-base font-semibold text-[#141514] transition-colors hover:bg-[#F3EDE4]"
                >
                  {link.label}
                </a>
              ))}
              {legalLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-2xl px-4 py-3 text-base font-semibold text-[#141514] transition-colors hover:bg-[#F3EDE4]"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="pt-4 border-t border-[#E5DFD3]/60 flex flex-col gap-2.5">
              {isAuthenticated ? (
                <>
                  <Link
                    href="/portal"
                    onClick={() => setMobileMenuOpen(false)}
                    className="pressable w-full inline-flex items-center justify-between rounded-2xl bg-[#141514] px-4 py-3.5 text-base font-bold text-white transition-colors hover:bg-[#2A2B2A]"
                  >
                    <span className="flex items-center gap-2">
                      <Building2 className="size-5 text-[#EA580C]" />
                      <span>Business Portal</span>
                    </span>
                    <span className="text-xs">↗</span>
                  </Link>
                  <Link
                    href="/pos"
                    onClick={() => setMobileMenuOpen(false)}
                    className="pressable w-full inline-flex items-center justify-between rounded-2xl bg-[#F3EDE4] px-4 py-3 text-sm font-bold text-[#141514]"
                  >
                    <span className="flex items-center gap-2">
                      <Store className="size-4 text-[#0F5132]" />
                      <span>Launch POS Till</span>
                    </span>
                    <span className="text-xs">↗</span>
                  </Link>
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="pressable w-full inline-flex items-center justify-between rounded-2xl bg-[#F3EDE4] px-4 py-3 text-sm font-bold text-[#141514]"
                  >
                    <span className="flex items-center gap-2">
                      <LayoutDashboard className="size-4 text-[#0F5132]" />
                      <span>Store Dashboard</span>
                    </span>
                    <span className="text-xs">↗</span>
                  </Link>
                  {onSignOut && (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onSignOut();
                      }}
                      className="w-full text-left px-4 py-2 text-xs font-semibold text-[#B91C1C] hover:underline cursor-pointer"
                    >
                      Sign out
                    </button>
                  )}
                </>
              ) : (
                <Link
                  href="/#contact"
                  onClick={() => setMobileMenuOpen(false)}
                  className="pressable w-full inline-flex items-center justify-center rounded-full bg-[#141514] py-3.5 text-base font-bold text-white transition-colors hover:bg-[#2A2B2A]"
                >
                  <span>Book demo</span>
                  <span className="ml-1 text-xs">↗</span>
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
