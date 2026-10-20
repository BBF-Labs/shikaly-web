"use client";

import { Check, ChevronLeft, ChevronRight, X } from "lucide-react";
import React, { useEffect, useState } from "react";

import type { IPaymentProviderRef } from "@/interface";
import { Button } from "@/components/ui/button";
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
    <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-[#f1eee8] border-[1.5px] border-[#d9d5ce] flex flex-col gap-3">
      {/* Swiper Header with Controls */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-[#10251b] uppercase tracking-wider">
            {multiple ? "Choose gateway" : "Payment gateway"}
          </span>
          {multiple && (
            <span className="text-[11px] text-[#6b7570] font-medium hidden sm:inline">
              (swipe or use arrows)
            </span>
          )}
        </div>

        {multiple && (
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="icon-xs"
              onClick={handlePrev}
              disabled={!canScrollLeft}
              aria-label="Previous provider"
              className="size-7 rounded-lg border-[#d9d5ce] bg-white text-[#10251b]"
            >
              <ChevronLeft className="size-4 stroke-[2.5]" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon-xs"
              onClick={handleNext}
              disabled={!canScrollRight}
              aria-label="Next provider"
              className="size-7 rounded-lg border-[#d9d5ce] bg-white text-[#10251b]"
            >
              <ChevronRight className="size-4 stroke-[2.5]" />
            </Button>
          </div>
        )}
      </div>

      {/* Swipeable Cards Carousel Container */}
      <div
        ref={containerRef}
        className="flex gap-3.5 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-2 pt-1 px-0.5 [-ms-overflow-style:none] scrollbar-none [&::-webkit-scrollbar]:hidden touch-pan-x"
      >
        {displayProviders.map((prov, i) => {
          const isProvSelected = selectedProvider === prov.value;
          return (
            <Button
              key={prov.value}
              type="button"
              role="radio"
              aria-checked={isProvSelected}
              variant={isProvSelected ? "dark" : "outline"}
              onClick={() => {
                onSelect(prov.value);
                scrollToIndex(i);
              }}
              className={cn(
                "w-67.5 sm:w-72.5 shrink-0 snap-start text-left rounded-2xl p-4 sm:p-5 h-auto border-[1.5px] flex flex-col justify-between select-none relative whitespace-normal font-normal",
                isProvSelected
                  ? "bg-[#082a1a] text-white border-[#10251b]"
                  : "bg-white text-[#10251b] border-[#d9d5ce]",
              )}
            >
              <div>
                {/* Provider Header */}
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-base leading-tight">
                      {prov.label}
                    </span>
                    {prov.value === "paystack" && (
                      <span
                        className={cn(
                          "px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider",
                          isProvSelected
                            ? "bg-[#f15a24] text-white"
                            : "bg-[#e6e2db] text-[#10251b]",
                        )}
                      >
                        Popular
                      </span>
                    )}
                  </div>
                  <span
                    className={cn(
                      "size-5 rounded-full border-[1.5px] grid place-items-center text-xs shrink-0 font-bold",
                      isProvSelected
                        ? "bg-[#f15a24] border-[#f15a24] text-white"
                        : "border-[#d9d5ce] text-transparent",
                    )}
                  >
                    <Check className="w-3.5 h-3.5 stroke-3" />
                  </span>
                </div>

                {/* Rate Callout */}
                <div className="text-lg sm:text-xl font-extrabold font-display tracking-tight text-[#f15a24] mb-1">
                  {prov.fee ?? ""}
                </div>

                <p
                  className={cn(
                    "text-xs leading-normal mb-3 font-medium",
                    isProvSelected ? "text-[#cfe0d6]" : "text-[#6b7570]",
                  )}
                >
                  {prov.badge}
                </p>

                {/* Pros & Cons */}
                <ul className="space-y-2 text-xs">
                  {prov.pros.map((p, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check className="size-3.5 text-[#27ae60] shrink-0 mt-0.5" />
                      <span
                        className={
                          isProvSelected ? "text-[#cfe0d6]" : "text-[#3f4a45]"
                        }
                      >
                        {p}
                      </span>
                    </li>
                  ))}
                  {prov.cons.map((c, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <X className="size-3.5 text-[#e74c3c] shrink-0 mt-0.5" />
                      <span
                        className={
                          isProvSelected
                            ? "text-[#cfe0d6]/70"
                            : "text-[#6b7570]"
                        }
                      >
                        {c}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </Button>
          );
        })}
      </div>

      {/* Pagination Indicators / Dots */}
      {multiple && (
        <div className="flex items-center justify-center gap-1.5 pt-1">
          {displayProviders.map((prov, i) => (
            <button
              key={prov.value}
              type="button"
              aria-label={`Slide ${i + 1} - ${prov.label}`}
              onClick={() => {
                scrollToIndex(i);
              }}
              className={cn(
                "h-1.5 rounded-full transition-all duration-200 cursor-pointer",
                activeSlide === i
                  ? "w-6 bg-[#f15a24]"
                  : "w-1.5 bg-[#d9d5ce] hover:bg-[#10251b]",
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}
