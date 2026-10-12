"use client";

import { BrandLockup } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, ArrowRight } from "lucide-react";
import Link from "next/link";

export function LandingHeader() {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/[0.08] bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 group transition-opacity hover:opacity-90">
            <BrandLockup size="sm" wordmark priority />
          </Link>
          <Badge
            variant="outline"
            className="hidden sm:inline-flex items-center gap-1.5 border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-[11px] font-medium px-2.5 py-0.5 rounded-full"
          >
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
            </span>
            Private Beta · Q1
          </Badge>
        </div>

        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
          <button
            type="button"
            onClick={() => scrollTo("product")}
            className="transition-colors hover:text-white"
          >
            Capabilities
          </button>
          <button
            type="button"
            onClick={() => scrollTo("features")}
            className="transition-colors hover:text-white"
          >
            Features
          </button>
          <button
            type="button"
            onClick={() => scrollTo("timeline")}
            className="transition-colors hover:text-white"
          >
            Roadmap
          </button>
          <button
            type="button"
            onClick={() => scrollTo("faq")}
            className="transition-colors hover:text-white"
          >
            FAQ
          </button>
        </nav>

        <div className="flex items-center gap-3">
          <Button
            size="sm"
            onClick={() => scrollTo("waitlist")}
            className="group relative overflow-hidden rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-1.5 text-xs font-semibold text-white shadow-md shadow-emerald-500/20 hover:from-emerald-400 hover:to-teal-400 transition-all hover:shadow-emerald-500/30"
          >
            <span className="flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" />
              Join Waitlist
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Button>
        </div>
      </div>
    </header>
  );
}
