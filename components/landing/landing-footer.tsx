import React from "react";
import Link from "next/link";

export function LandingFooter() {
  return (
    <footer className="w-full bg-[#FAF7F2] border-t border-black/5 py-12">
      <div className="mx-auto max-w-7xl px-6 lg:px-12 flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-[#666766]">
        <div>
          © {new Date().getFullYear()} BetaForge Labs. Shikaly is a BetaForge product.
        </div>

        <div className="flex items-center gap-6 font-medium">
          <Link
            href="/privacy" // *
            className="hover:text-[#EA580C] transition-colors"
          >
            Privacy
          </Link>
          <span>·</span>
          <Link
            href="/terms" // *
            className="hover:text-[#EA580C] transition-colors"
          >
            Terms
          </Link>
          <span>·</span>
          <Link href="/security" className="hover:text-[#EA580C] transition-colors">
            Security
          </Link>
        </div>
      </div>
    </footer>
  );
}
