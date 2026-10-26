"use client";

import { Check, ChevronLeft, ChevronRight, X } from "lucide-react";
import React, { useEffect, useState } from "react";

import type { IPaymentProviderRef } from "@/interface";
import { PillButton } from "@/components/auth/pill-button";
import { cn } from "@/lib/utils";

export interface ProviderSwiperProps {
  selectedProvider: string;
  onSelect: (provider: string) => void;
  providers?: IPaymentProviderRef[];
}

export function ProviderSwiper({
  selectedProvider,
  onSelect,
  providers,
}: ProviderSwiperProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [activeSlide, setActiveSlide] = useState(0);

  const displayProviders = (providers ?? []).map((prov) => ({
    value: prov.code,
    label: prov.name,
    badge: prov.badge ?? null,
    fee: prov.fee ?? null,
    pros: prov.pros || [],
    cons: prov.cons || [],
  }));

  const updateScrollState = React.useCallback(() => {
    if (!containerRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth, children } =
      containerRef.current;
    setCanScrollLeft(scrollLeft > 8);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 8);

    const containerRect = containerRef.current.getBoundingClientRect();
    let closestIndex = 0;
    let minDistance = Infinity;

    for (let i = 0; i < children.length; i++) {
      const child = children[i] as HTMLElement;
      const childRect = child.getBoundingClientRect();
      const distance = Math.abs(childRect.left - containerRect.left);
      if (distance < minDistance) {
        minDistance = distance;
        closestIndex = i;
      }
    }
    setActiveSlide(closestIndex);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    updateScrollState();
    el.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);
    return () => {
      el.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [updateScrollState]);

  const scrollToIndex = (idx: number) => {
    if (!containerRef.current) return;
    const cards = containerRef.current.children;
    if (cards[idx]) {
      (cards[idx] as HTMLElement).scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "start",
      });
    }
  };

  const handlePrev = () => {
    const targetIdx = Math.max(0, activeSlide - 1);
    scrollToIndex(targetIdx);
  };

  const handleNext = () => {
    const targetIdx = Math.min(displayProviders.length - 1, activeSlide + 1);
    scrollToIndex(targetIdx);
  };

  const multiple = displayProviders.length > 1;

  return (
    <div className="mt-4 flex flex-col gap-4 rounded-[1.25rem] bg-(--lp-surface) p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-[18px] font-semibold text-(--lp-ink)">
            {multiple ? "Choose gateway" : "Payment gateway"}
          </span>
          {multiple && (
            <span className="hidden text-[16px] text-(--lp-muted) sm:inline">(swipe or use arrows)</span>
          )}
        </div>

        {multiple && (
          <div className="flex items-center gap-2">
            <PillButton
              variant="outline"
              size="md"
              onClick={handlePrev}
              disabled={!canScrollLeft}
              aria-label="Previous provider"
              className="size-12 px-0"
            >
              <ChevronLeft aria-hidden="true" />
            </PillButton>
            <PillButton
              variant="outline"
              size="md"
              onClick={handleNext}
              disabled={!canScrollRight}
              aria-label="Next provider"
              className="size-12 px-0"
            >
              <ChevronRight aria-hidden="true" />
            </PillButton>
          </div>
        )}
      </div>

      <div
        ref={containerRef}
        className="flex touch-pan-x snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-1 [-ms-overflow-style:none] scrollbar-none [&::-webkit-scrollbar]:hidden"
      >
        {displayProviders.map((prov, i) => {
          const isProvSelected = selectedProvider === prov.value;
          return (
            <button
              key={prov.value}
              type="button"
              role="radio"
              aria-checked={isProvSelected}
              onClick={() => {
                onSelect(prov.value);
                scrollToIndex(i);
              }}
              className={cn(
                "relative flex w-[17rem] shrink-0 snap-start flex-col rounded-[1.25rem] p-5 text-left transition-[background-color,transform] duration-150 outline-none select-none focus-visible:ring-2 focus-visible:ring-(--lp-ink) active:scale-[0.97] sm:w-72",
                isProvSelected
                  ? "bg-(--lp-ember) text-(--lp-ember-ink)"
                  : "bg-(--lp-bg) text-(--lp-ink) hover:bg-(--lp-raise)",
              )}
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[20px] leading-tight font-semibold">{prov.label}</span>
                  {prov.value === "paystack" && (
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[14px] font-medium",
                        isProvSelected
                          ? "bg-(--lp-ember-ink) text-(--lp-ember)"
                          : "bg-(--lp-mint) text-(--lp-mint-ink)",
                      )}
                    >
                      Popular
                    </span>
                  )}
                </div>
                {isProvSelected && (
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-(--lp-ember-ink) text-(--lp-ember)">
                    <Check className="size-4" strokeWidth={3} aria-hidden="true" />
                  </span>
                )}
              </div>

              <div className="mb-1 text-[22px] font-semibold tracking-[-0.02em]">{prov.fee ?? ""}</div>

              <p
                className={cn(
                  "mb-3 text-[16px] leading-snug",
                  isProvSelected ? "text-(--lp-ember-ink)/80" : "text-(--lp-muted)",
                )}
              >
                {prov.badge}
              </p>

              <ul className="space-y-2 text-[16px]">
                {prov.pros.map((p, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check className="mt-1 size-4 shrink-0" aria-hidden="true" />
                    <span>{p}</span>
                  </li>
                ))}
                {prov.cons.map((c, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <X className="mt-1 size-4 shrink-0 opacity-60" aria-hidden="true" />
                    <span className={isProvSelected ? "text-(--lp-ember-ink)/80" : "text-(--lp-muted)"}>
                      {c}
                    </span>
                  </li>
                ))}
              </ul>
            </button>
          );
        })}
      </div>

      {multiple && (
        <div className="flex items-center justify-center gap-2">
          {displayProviders.map((prov, i) => (
            <button
              key={prov.value}
              type="button"
              aria-label={`Slide ${i + 1} - ${prov.label}`}
              onClick={() => {
                scrollToIndex(i);
              }}
              className={cn(
                "h-2 cursor-pointer rounded-full transition-[width,background-color] duration-200",
                activeSlide === i ? "w-6 bg-(--lp-ember)" : "w-2 bg-(--lp-raise) hover:bg-(--lp-muted)",
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}
