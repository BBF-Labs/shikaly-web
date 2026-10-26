"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import React from "react";

import type { IBusinessType } from "@/interface";
import { AuthHeading } from "@/components/auth/auth-heading";
import { describeCapabilities, EASINGS } from "@/lib";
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
  const reduceMotion = useReducedMotion();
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
    <section className="flex flex-col gap-8">
      <AuthHeading
        title="What kind of business do you run?"
        description="We'll switch on the right defaults. You can change this later."
        descriptionClassName="max-w-xl"
        className="[&_h1]:text-[clamp(2rem,4vw,3.5rem)] [&_h1]:leading-[1.05]"
      />

      {loading && displayCategories.length === 0 && (
        <p className="text-[18px] text-(--lp-muted)">Loading business types…</p>
      )}

      <div
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
        role="radiogroup"
        aria-label="Business kind"
      >
        {displayCategories.map((catItem, index) => {
          const isSelected = category === catItem.value;
          const CatIcon = catItem.icon;
          return (
            <motion.button
              key={catItem.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelectCategory(catItem.value)}
              initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: EASINGS.easeOut, delay: reduceMotion ? 0 : index * 0.04 }}
              whileTap={reduceMotion ? undefined : { scale: 0.97 }}
              className={cn(
                "flex w-full flex-col gap-4 rounded-[1.25rem] p-5 text-left outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-(--lp-ink) focus-visible:ring-offset-2 focus-visible:ring-offset-(--lp-bg)",
                isSelected
                  ? "bg-(--lp-ember) text-(--lp-ember-ink)"
                  : "bg-(--lp-surface) text-(--lp-ink) hover:bg-(--lp-raise)",
              )}
            >
              <span className="flex items-start justify-between gap-3">
                <span
                  className={cn(
                    "grid size-12 shrink-0 place-items-center rounded-full",
                    isSelected ? "bg-(--lp-ember-ink) text-(--lp-ember)" : "bg-(--lp-raise) text-(--lp-ink)",
                  )}
                >
                  <CatIcon className="size-6" aria-hidden="true" />
                </span>
                {isSelected && (
                  <span className="grid size-7 place-items-center rounded-full bg-(--lp-ember-ink) text-(--lp-ember)">
                    <Check className="size-4" strokeWidth={3} aria-hidden="true" />
                  </span>
                )}
              </span>
              <span className="flex flex-col gap-1">
                <span className="text-[20px] leading-tight font-semibold tracking-[-0.02em]">
                  {catItem.name}
                </span>
                <span
                  className={cn(
                    "text-[17px] leading-snug",
                    isSelected ? "text-(--lp-ember-ink)/80" : "text-(--lp-muted)",
                  )}
                >
                  {catItem.desc}
                </span>
              </span>
              {isSelected && catItem.defaults && (
                <span className="text-[16px] leading-snug text-(--lp-ember-ink)/80">
                  <strong className="font-semibold text-(--lp-ember-ink)">Defaults applied: </strong>
                  {catItem.defaults}
                </span>
              )}
            </motion.button>
          );
        })}
      </div>

      {error && <p className="text-[16px] font-medium text-(--lp-danger)">{error}</p>}
    </section>
  );
}
