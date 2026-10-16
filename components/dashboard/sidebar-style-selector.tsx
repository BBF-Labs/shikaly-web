"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Columns2, LayoutTemplate } from "lucide-react";
import { useState } from "react";

import type { TSidebarShell } from "@/hooks/use-appearance";
import { cn } from "@/lib/utils";

export interface SidebarStyleSelectorProps {
  currentShell: TSidebarShell;
  onSelect: (shell: TSidebarShell) => void;
  className?: string;
}

export function SidebarStyleSelector({
  currentShell,
  onSelect,
  className,
}: SidebarStyleSelectorProps) {
  const [hoveredId, setHoveredId] = useState<TSidebarShell | null>(null);

  const OPTIONS: {
    id: TSidebarShell;
    title: string;
    desc: string;
    details: string;
    icon: typeof LayoutTemplate;
  }[] = [
    {
      id: "full_height",
      title: "Full Height (Edge-to-Edge)",
      desc: "Straight 100vh edge flush with screen",
      details: "Full height · Edge-to-edge flush",
      icon: LayoutTemplate,
    },
    {
      id: "floating",
      title: "Floating Curved Card",
      desc: "Curved card with padded screen inset",
      details: "Curved card · Soft padded inset",
      icon: Columns2,
    },
  ];

  return (
    <div className={cn("grid grid-cols-1 md:grid-cols-2 gap-4 items-start", className)}>
      {OPTIONS.map((opt) => {
        const isSelected = currentShell === opt.id;
        const isHovered = hoveredId === opt.id;
        const Icon = opt.icon;

        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onSelect(opt.id)}
            onMouseEnter={() => setHoveredId(opt.id)}
            onMouseLeave={() => setHoveredId(null)}
            className={cn(
              "group w-full text-left rounded-xl sm:rounded-2xl p-4 sm:p-4.5 cursor-pointer transition-colors flex flex-col justify-between border-[1.5px]",
              isSelected
                ? "bg-[#082a1a] text-white border-[#10251b] shadow-[4px_4px_0_var(--accent)]"
                : "bg-white text-charcoal border-[#d9d5ce] hover:border-[#10251b] dark:bg-card dark:text-foreground dark:border-border",
            )}
          >
            <div className="flex items-center gap-3.5 sm:gap-4 w-full">
              <span
                className={cn(
                  "size-10 sm:size-11 rounded-xl grid place-items-center shrink-0 transition-colors shadow-xs group-hover:scale-105 duration-200",
                  isSelected
                    ? "bg-accent text-white"
                    : "bg-[#f1eee8] dark:bg-muted text-charcoal dark:text-foreground",
                )}
              >
                <Icon className="size-5 stroke-[2.2]" />
              </span>

              <div className="flex-1 min-w-0">
                <b className="block font-bold text-sm sm:text-base leading-tight mb-0.5 truncate">
                  {opt.title}
                </b>
                <p
                  className={cn(
                    "text-xs leading-normal truncate",
                    isSelected ? "text-[#cfe0d6]" : "text-[#6b7570] dark:text-muted-foreground",
                  )}
                >
                  {opt.desc}
                </p>
              </div>

              {/* Step 1 Check circle badge */}
              <span
                className={cn(
                  "size-5 sm:size-5.5 rounded-full border-[1.5px] grid place-items-center text-xs shrink-0 font-bold transition-all",
                  isSelected
                    ? "bg-accent border-accent text-white"
                    : "border-[#d9d5ce] dark:border-stone-700 text-transparent group-hover:border-stone-400",
                )}
              >
                <Check className="size-3.5 stroke-[3]" />
              </span>
            </div>

            {/* Framer motion spring drawer: only reveals on hover */}
            <AnimatePresence initial={false}>
              {isHovered && (
                <motion.div
                  initial={{ opacity: 0, height: 0, transform: "translateY(4px)" }}
                  animate={{ opacity: 1, height: "auto", transform: "translateY(0px)" }}
                  exit={{ opacity: 0, height: 0, transform: "translateY(2px)" }}
                  transition={{ type: "spring", bounce: 0, duration: 0.22 }}
                  className="overflow-hidden w-full"
                >
                  <div
                    className={cn(
                      "mt-3 pt-2.5 border-t text-xs truncate flex items-center gap-1.5",
                      isSelected
                        ? "border-white/20 text-[#cfe0d6]"
                        : "border-stone/15 dark:border-border text-charcoal/80 dark:text-stone-300",
                    )}
                  >
                    <span className="size-1.5 rounded-full bg-accent shrink-0 animate-pulse" />
                    <strong
                      className={cn(
                        "font-bold shrink-0",
                        isSelected ? "text-white" : "text-charcoal dark:text-foreground",
                      )}
                    >
                      {isSelected ? "Shell applied:" : "Click to select:"}
                    </strong>
                    <span className="truncate">{opt.details}</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </button>
        );
      })}
    </div>
  );
}
