"use client";

import { ArrowLeft } from "lucide-react";
import React from "react";

import { Button } from "@/components/ui/button";
import { ShikalyLogo } from "@/components/brand/shikaly-logo";
import { cn } from "@/lib/utils";

export interface StoreSetupHeaderProps {
  businessName: string;
}

export function StoreSetupHeader({ businessName }: StoreSetupHeaderProps) {
  return (
    <header className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 bg-(--lp-bg)">
      <ShikalyLogo size="md" />
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-bold bg-(--lp-surface) text-(--lp-ink)">
        {businessName}
      </span>
    </header>
  );
}

export interface StoreSetupProgressProps {
  step: number;
  totalSteps?: number;
  onBack: () => void;
}

export function StoreSetupProgress({
  step,
  totalSteps = 4,
  onBack,
}: StoreSetupProgressProps) {
  return (
    <div className="max-w-2xl w-full mx-auto px-4 sm:px-6 pt-6 sm:pt-10 flex items-center gap-3 sm:gap-4">
      {step > 1 && (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onBack}
          aria-label="Previous step"
          className="size-8 sm:size-9 rounded-full text-(--lp-ink) hover:bg-(--lp-raise) shrink-0 -ml-2"
        >
          <ArrowLeft className="size-4 sm:size-5 stroke-[2.5]" />
        </Button>
      )}
      <div className="flex gap-1.5 flex-1 h-1.5 rounded-full overflow-hidden">
        {Array.from({ length: totalSteps }, (_, i) => i + 1).map((s) => (
          <div
            key={s}
            className={cn(
              "flex-1 h-full rounded-full transition-colors duration-250",
              s <= step ? "bg-(--lp-ink)" : "bg-(--lp-raise)"
            )}
          />
        ))}
      </div>
      <span className="text-sm text-(--lp-muted) shrink-0 font-medium select-none">
        <b className="font-bold text-(--lp-ink)">{step}</b> of {totalSteps}
      </span>
    </div>
  );
}
