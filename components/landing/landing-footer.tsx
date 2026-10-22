import React from "react";
import Link from "next/link";
import { ShikalyLogo } from "@/components/brand/shikaly-logo";

export function LandingFooter() {
  return (
    <footer className="bg-[#0B3A24] text-[#FAF7F2]/75 border-t border-white/10">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:px-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
        {/* Brand Column */}
        <div className="flex flex-col gap-4">
          <Link aria-label="Shikaly home" className="w-fit" href="/">
            <ShikalyLogo size="lg" inverse />
          </Link>
          <p className="max-w-72.5 text-sm leading-relaxed text-balance text-[#FAF7F2]/80">
            The retail till and inventory engine built for Ghana. Keep selling
            when the internet goes off, track your stock, and collect payments
            directly to your wallet.
          </p>
          <p className="flex items-center gap-2 text-xs text-[#FAF7F2]/80">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-[#27FB6B] animate-pulse"
            />
            Live in Ghana · Works 100% Offline
          </p>
          <div className="flex flex-col gap-1 text-xs text-[#FAF7F2]/80 pt-1">
            <a
              href="mailto:akwaaba@shikaly.app"
              className="w-fit font-semibold transition-colors hover:text-[#EA580C]"
            >
              akwaaba@shikaly.app
            </a>
            <a
              href="tel:+233599835538"
              className="w-fit font-semibold transition-colors hover:text-[#EA580C]"
            >
              +233 59 983 5538
            </a>
          </div>
        </div>

        {/* 4 Navigation Columns */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4">
          {/* Column 1: Product */}
          <nav aria-label="Product" className="flex flex-col gap-2.5 text-sm">
            <p className="mb-1 text-xs font-semibold tracking-wide text-[#FAF7F2] uppercase">
              Product
            </p>
            <Link
              className="w-fit transition-colors hover:text-[#EA580C]"
              href="/#features"
            >
              POS till
            </Link>
            <Link
              className="w-fit transition-colors hover:text-[#EA580C]"
              href="/#features"
            >
              Offline checkout
            </Link>
            <Link
              className="w-fit transition-colors hover:text-[#EA580C]"
              href="/#features"
            >
              Mobile money
            </Link>
            <Link
              className="w-fit transition-colors hover:text-[#EA580C]"
              href="/#features"
            >
              Stock &amp; expiry
            </Link>
            <Link
              className="w-fit transition-colors hover:text-[#EA580C]"
              href="/#features"
            >
              Multi-branch
            </Link>
          </nav>

          {/* Column 2: What you sell */}
          <nav
            aria-label="What you sell"
            className="flex flex-col gap-2.5 text-sm"
          >
            <p className="mb-1 text-xs font-semibold tracking-wide text-[#FAF7F2] uppercase">
              What you sell
            </p>
            <Link
              className="w-fit transition-colors hover:text-[#EA580C]"
              href="/#industries"
            >
              Pharmacy &amp; Chemist
            </Link>
            <Link
              className="w-fit transition-colors hover:text-[#EA580C]"
              href="/#industries"
            >
              Retail &amp; Boutique
            </Link>
            <Link
              className="w-fit transition-colors hover:text-[#EA580C]"
              href="/#industries"
            >
              Supermarket
            </Link>
            <Link
              className="w-fit transition-colors hover:text-[#EA580C]"
              href="/#industries"
            >
              Student seller
            </Link>
            <Link
              className="w-fit transition-colors hover:text-[#EA580C]"
              href="/#industries"
            >
              Hardware shop
            </Link>
          </nav>

          {/* Column 3: Company */}
          <nav aria-label="Company" className="flex flex-col gap-2.5 text-sm">
            <p className="mb-1 text-xs font-semibold tracking-wide text-[#FAF7F2] uppercase">
              Company
            </p>
            <Link
              className="w-fit transition-colors hover:text-[#EA580C]"
              href="/pricing"
            >
              Pricing
            </Link>
            <Link
              className="w-fit transition-colors hover:text-[#EA580C]"
              href="/about"
            >
              Why Shikaly
            </Link>
            <Link
              className="w-fit transition-colors hover:text-[#EA580C]"
              href="/about"
            >
              About us
            </Link>
            <Link
              className="w-fit transition-colors hover:text-[#EA580C]"
              href="/about"
            >
              Promises
            </Link>
            <Link
              className="w-fit transition-colors hover:text-[#EA580C]"
              href="/#contact"
            >
              Contact us
            </Link>
          </nav>

          {/* Column 4: Resources */}
          <nav aria-label="Resources" className="flex flex-col gap-2.5 text-sm">
            <p className="mb-1 text-xs font-semibold tracking-wide text-[#FAF7F2] uppercase">
              Resources
            </p>
            <Link
              className="w-fit transition-colors hover:text-[#EA580C]"
              href="/#features"
            >
              Hardware setup
            </Link>
            <Link
              className="w-fit transition-colors hover:text-[#EA580C]"
              href="/#contact"
            >
              Help center
            </Link>
            <Link
              className="w-fit transition-colors hover:text-[#EA580C]"
              href="/download"
            >
              Download the app
            </Link>
            <Link
              className="w-fit transition-colors hover:text-[#EA580C]"
              href="/signup"
            >
              Switch to Shikaly
            </Link>
            <Link
              className="w-fit transition-colors hover:text-[#EA580C]"
              href="/#contact"
            >
              Accra office
            </Link>
          </nav>
        </div>
      </div>

      {/* Bottom Sub-footer */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-5 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-12">
          <span>
            © {new Date().getFullYear()} Shikaly. A BetaForge Labs product.
          </span>
          <nav aria-label="Legal" className="flex flex-wrap gap-5">
            <Link
              className="transition-colors hover:text-[#EA580C]"
              href="/privacy"
            >
              Privacy
            </Link>
            <Link
              className="transition-colors hover:text-[#EA580C]"
              href="/terms"
            >
              Terms
            </Link>
            <Link
              className="transition-colors hover:text-[#EA580C]"
              href="/cookies"
            >
              Cookies
            </Link>
            <Link
              className="transition-colors hover:text-[#EA580C]"
              href="/status"
            >
              Status
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
