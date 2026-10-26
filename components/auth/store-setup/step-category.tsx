"use client";

import { Check } from "lucide-react";
import React from "react";

import type { IBusinessType } from "@/interface";
import { Button } from "@/components/ui/button";
import { describeCapabilities } from "@/lib";
import { cn } from "@/lib/utils";

import { CATEGORY_ICON_MAP, FALLBACK_BUSINESS_TYPE_ICON } from "./constants";

export interface StoreSetupCategoryStepProps {
  category: string;
  onSelectCategory: (value: string) => void;
  businessTypes?: IBusinessType[];
  loading?: boolean;
  error?: string;
}

export function StoreSetupCategoryStep({
  category,
  onSelectCategory,
  businessTypes,
  loading,
  error,
}: StoreSetupCategoryStepProps) {
  const displayCategories = (businessTypes ?? [])
    .slice()
    .sort((a, b) => a.sort - b.sort)
    .map((type) => ({
      value: type.code,
      name: type.name,
      desc: type.description,
      defaults: describeCapabilities(type.capabilities ?? []),
      icon: CATEGORY_ICON_MAP[type.icon] || CATEGORY_ICON_MAP[type.code] || FALLBACK_BUSINESS_TYPE_ICON,
    }));

  return (
    <section>
      <h1 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-[32px] tracking-tight text-ink mb-2 leading-tight">
        What kind of business do you run?
      </h1>
      <p className="text-sm sm:text-base text-ink-3 mb-7 leading-normal">
        We&apos;ll switch on the right defaults. You can change this later.
      </p>

      {loading && displayCategories.length === 0 && (
        <p className="text-sm text-ink-3">Loading business types…</p>
      )}

      <div className="flex flex-col gap-3" role="radiogroup" aria-label="Business kind">
        {displayCategories.map((catItem) => {
          const isSelected = category === catItem.value;
          const CatIcon = catItem.icon;
          return (
            <Button
              key={catItem.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              variant={isSelected ? "dark" : "outline"}
              onClick={() => onSelectCategory(catItem.value)}
              className={cn(
                "w-full text-left rounded-xl sm:rounded-2xl p-3.5 sm:p-4 h-auto flex flex-col items-stretch whitespace-normal font-normal",
                isSelected
                  ? "bg-[#082a1a] text-white border-border"
                  : "bg-card text-ink border-border"
              )}
            >
              <div className="flex items-center gap-3 sm:gap-4 w-full">
                <span
                  className={cn(
                    "size-9 sm:size-10 rounded-xl grid place-items-center shrink-0 transition-colors",
                    isSelected ? "bg-accent text-white" : "bg-bg-2 text-ink"
                  )}
                >
                  <CatIcon className="w-4.5 h-4.5 sm:w-5 sm:h-5 stroke-2" />
                </span>
                <span className="flex-1 min-w-0">
                  <b className="block font-bold text-sm sm:text-base leading-tight mb-0.5">{catItem.name}</b>
                  <p
                    className={cn(
                      "text-xs leading-normal",
                      isSelected ? "text-[#cfe0d6]" : "text-ink-3"
                    )}
                  >
                    {catItem.desc}
                  </p>
                </span>
                <span
                  className={cn(
                    "size-5 sm:size-5.5 rounded-full border grid place-items-center text-xs shrink-0 font-bold",
                    isSelected
                      ? "bg-accent border-accent text-white"
                      : "border-border text-transparent"
                  )}
                >
                  <Check className="w-3.5 h-3.5 stroke-3" />
                </span>
              </div>

              {/* Defaults applied section inside the card */}
              {isSelected && catItem.defaults && (
                <p className="mt-2.5 sm:mt-3 pt-2.5 sm:pt-3 border-t border-white/20 text-xs text-[#cfe0d6] leading-relaxed w-full">
                  <strong className="font-bold text-white mr-1.5">Defaults applied:</strong>
                  <span>{catItem.defaults}</span>
                </p>
              )}
            </Button>
          );
        })}
      </div>

      {error && (
        <p className="mt-2 text-xs font-semibold text-danger">
          {error}
        </p>
      )}
    </section>
  );
}
