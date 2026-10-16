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
    <header className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[#e6e2db] bg-[#faf7f2]">
      <ShikalyLogo size="md" />
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#f1eee8] text-[#3f4a45]">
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
          className="size-8 sm:size-9 rounded-xl text-[#10251b] hover:bg-[#e6e2db] shrink-0 -ml-2"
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
              s <= step ? "bg-[#10251b]" : "bg-[#e6e2db]"
            )}
          />
        ))}
      </div>
      <span className="text-xs text-[#6b7570] shrink-0 font-medium select-none">
        <b className="font-bold text-[#10251b]">{step}</b> of {totalSteps}
      </span>
    </div>
  );
}
