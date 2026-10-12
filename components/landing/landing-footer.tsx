import { BrandLockup } from "@/components/layout";
import { ShieldCheck, Lock, Heart } from "lucide-react";

export function LandingFooter() {
  return (
    <footer className="border-t border-white/[0.08] bg-black/60 backdrop-blur-xl py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 pb-10 border-b border-white/[0.08]">
          <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
            <BrandLockup size="sm" wordmark />
            <span className="hidden sm:inline text-muted-foreground">·</span>
            <p className="text-xs text-muted-foreground">
              The Modern Operating System for Ghanaian Retail & Commerce.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <ShieldCheck className="h-4 w-4" />
              GRA E-VAT Compliant
            </span>
            <span className="flex items-center gap-1.5 text-teal-400">
              <Lock className="h-4 w-4" />
              Paystack PCI-DSS Level 1
            </span>
            <span className="text-white/60">
              Double-Entry Pesewas Ledger
            </span>
          </div>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p className="flex items-center gap-1 text-center sm:text-left">
            Designed & Engineered with <Heart className="h-3 w-3 text-red-500 fill-red-500 inline" /> by{" "}
            <span className="text-white font-medium">BetaForge Labs</span> in Accra, Ghana 🇬🇭
          </p>

          <p className="text-center sm:text-right">
            &copy; {new Date().getFullYear()} Shikaly. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
