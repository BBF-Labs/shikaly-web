"use client";

import { Check, ChevronDown, Plus, Store, Tag, X } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  type ICategorySuggestion,
  mergeAndDeduplicateCategories,
  normalizeCategoryName,
} from "@/lib";
import { cn } from "@/lib/utils";

export interface CategoryComboboxProps {
  id?: string;
  value: string;
  onChange: (value: string, categoryId?: string) => void;
  businessType?: string | null;
  existingCategories?: (string | { id?: string; name: string; slug?: string })[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  size?: "sm" | "default";
  allowAll?: boolean;
  allLabel?: string;
  allowCustom?: boolean;
}

export function CategoryCombobox({
  id,
  value,
  onChange,
  businessType = "retail",
  existingCategories = [],
  placeholder = "Search or enter category…",
  disabled = false,
  className,
  size = "sm",
  allowAll = false,
  allLabel = "All Categories",
  allowCustom = true,
}: CategoryComboboxProps) {
  const generatedId = useId();
  const inputId = id ?? `cat-combobox-${generatedId}`;
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);

  const displayBusinessType = useMemo(() => {
    if (!businessType) return "General Store";
    const cleaned = businessType.replace(/[_-]/g, " ");
    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }, [businessType]);

  const { all, filtered, exactMatch, normalizedCustom } = useMemo(() => {
    return mergeAndDeduplicateCategories({
      businessType,
      existingCategories,
      query: value,
    });
  }, [businessType, existingCategories, value]);

  const suggestedList = useMemo(() => {
    return filtered.filter((item) => item.isSuggested);
  }, [filtered]);

  const existingList = useMemo(() => {
    return filtered.filter((item) => item.isExisting);
  }, [filtered]);

  const allVisibleItems = useMemo(() => {
    const items: Array<{
      type: "all" | "custom" | "suggested" | "existing";
      name: string;
      id?: string;
      category?: ICategorySuggestion;
    }> = [];

    if (allowAll) {
      items.push({ type: "all", name: allLabel, id: "all" });
    }

    if (allowCustom && normalizedCustom) {
      items.push({ type: "custom", name: normalizedCustom });
    }

    for (const cat of suggestedList) {
      items.push({ type: "suggested", name: cat.name, id: cat.id, category: cat });
    }

    for (const cat of existingList) {
      items.push({ type: "existing", name: cat.name, id: cat.id, category: cat });
    }

    return items;
  }, [allowAll, allLabel, allowCustom, normalizedCustom, suggestedList, existingList]);

  useEffect(() => {
    setHighlightedIndex(-1);
  }, [value, open]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSelect = (category: ICategorySuggestion) => {
    const normalized = normalizeCategoryName(category.name);
    onChange(normalized, category.id);
    setOpen(false);
    inputRef.current?.focus();
  };

  const handleSelectAll = () => {
    onChange("all", undefined);
    setOpen(false);
    inputRef.current?.focus();
  };

  const handleSelectCustom = (customName: string) => {
    const normalized = normalizeCategoryName(customName);
    if (!normalized) return;

    const matched = all.find(
      (item) => item.name.toLowerCase() === normalized.toLowerCase(),
    );

    onChange(normalized, matched?.id);
    setOpen(false);
    inputRef.current?.focus();
  };

  const handleInputBlur = () => {
    if (value && value !== "all") {
      const normalized = normalizeCategoryName(value);
      if (normalized !== value) {
        const matched = all.find(
          (item) => item.name.toLowerCase() === normalized.toLowerCase(),
        );
        onChange(normalized, matched?.id);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      setOpen(true);
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev < allVisibleItems.length - 1 ? prev + 1 : 0,
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev > 0 ? prev - 1 : allVisibleItems.length - 1,
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (highlightedIndex >= 0 && allVisibleItems[highlightedIndex]) {
        const item = allVisibleItems[highlightedIndex];
        if (item.type === "all") {
          handleSelectAll();
        } else if (item.type === "custom") {
          handleSelectCustom(item.name);
        } else if (item.category) {
          handleSelect(item.category);
        }
      } else if (exactMatch) {
        handleSelect(exactMatch);
      } else if (allowCustom && normalizedCustom) {
        handleSelectCustom(normalizedCustom);
      } else if (filtered[0]) {
        handleSelect(filtered[0]);
      } else if (value.trim()) {
        const normalized = normalizeCategoryName(value);
        const matched = all.find(
          (it) => it.name.toLowerCase() === normalized.toLowerCase(),
        );
        onChange(normalized, matched?.id);
        setOpen(false);
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      <Input
        id={inputId}
        ref={inputRef}
        type="text"
        size={size}
        disabled={disabled}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          if (!open) setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={handleInputBlur}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        aria-expanded={open}
        aria-haspopup="listbox"
        autoComplete="off"
        leftIcon={
          <Tag
            className="size-3.5 text-stone/70 dark:text-muted-foreground"
            aria-hidden="true"
          />
        }
        rightIcon={
          value && value !== "all" && !disabled ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              tabIndex={-1}
              onClick={(e) => {
                e.stopPropagation();
                onChange(allowAll ? "all" : "", undefined);
                inputRef.current?.focus();
              }}
              className="size-7 rounded-[8px] text-stone hover:bg-stone/10 hover:text-charcoal dark:hover:text-foreground cursor-pointer outline-none transition-colors border-0 shadow-none"
              aria-label="Clear category"
              title="Clear category"
            >
              <X className="size-3.5 opacity-70 hover:opacity-100" />
            </Button>
          ) : (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              tabIndex={-1}
              disabled={disabled}
              onClick={() => {
                setOpen((prev) => !prev);
                inputRef.current?.focus();
              }}
              className="size-7 rounded-[8px] text-stone hover:bg-stone/10 hover:text-charcoal dark:hover:text-foreground cursor-pointer outline-none transition-colors border-0 shadow-none"
              aria-label="Toggle category options"
            >
              <ChevronDown
                className={cn(
                  "size-3.5 opacity-60 transition-transform duration-150",
                  open && "rotate-180",
                )}
              />
            </Button>
          )
        }
      />

      {open && (
        <div
          ref={dropdownRef}
          role="listbox"
          className="absolute left-0 top-[calc(100%+6px)] z-50 max-h-64 w-full overflow-y-auto overflow-x-hidden rounded-[14px] border-[1.5px] border-ink bg-white p-1.5 text-ink shadow-[4px_4px_0_var(--ink)] outline-none dark:bg-card dark:border-border dark:text-foreground dark:shadow-[4px_4px_0_var(--foreground)]"
        >
          {allowAll && (
            <div className="mb-1">
              <Button
                type="button"
                role="option"
                variant="ghost"
                aria-selected={value === "all"}
                onMouseDown={(e) => e.preventDefault()}
                onClick={handleSelectAll}
                className={cn(
                  "relative flex h-auto w-full cursor-pointer justify-start items-center gap-2 rounded-[7px] py-1.5 pl-2.5 pr-7 text-xs font-medium text-ink outline-none select-none transition-all duration-150 border-0 hover:bg-sand/80 hover:text-ink hover:translate-x-0.5 dark:text-foreground dark:hover:bg-muted/30 shadow-none hover:shadow-none",
                  highlightedIndex === 0 &&
                    "bg-sand/80 text-ink translate-x-0.5 dark:bg-muted/30",
                  value === "all" &&
                    "bg-emerald-50 text-[#0F5132] font-semibold dark:bg-emerald-950/40 dark:text-emerald-300",
                )}
              >
                <Tag className="size-3 text-stone/50 dark:text-muted-foreground shrink-0" />
                <span className="truncate">{allLabel}</span>
                {value === "all" && (
                  <span className="absolute right-2 flex size-3.5 items-center justify-center text-[#0F5132] dark:text-emerald-400">
                    <Check className="size-3.5" />
                  </span>
                )}
              </Button>
            </div>
          )}

          {allowCustom && normalizedCustom && (
            <div className="mb-1 border-b border-border pb-1">
              <Button
                type="button"
                role="option"
                variant="ghost"
                aria-selected={false}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handleSelectCustom(normalizedCustom)}
                className={cn(
                  "relative flex h-auto w-full cursor-pointer justify-start items-center gap-2 rounded-[7px] py-1.5 pl-2.5 pr-7 text-xs font-semibold text-[#0F5132] outline-none select-none transition-all duration-150 border-0 hover:bg-emerald-50 hover:translate-x-0.5 dark:text-emerald-300 dark:hover:bg-emerald-950/40 shadow-none hover:shadow-none",
                  allVisibleItems[highlightedIndex]?.type === "custom" &&
                    "bg-emerald-50 translate-x-0.5 dark:bg-emerald-950/40",
                )}
              >
                <Plus className="size-3.5 shrink-0 text-[#0F5132] dark:text-emerald-400" />
                <span className="truncate">Use &quot;{normalizedCustom}&quot;</span>
              </Button>
            </div>
          )}

          {suggestedList.length > 0 && (
            <div className="mb-1">
              <div className="px-2 py-1 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                Suggested for {displayBusinessType}
              </div>
              <div className="space-y-0.5">
                {suggestedList.map((item) => {
                  const isChecked =
                    value.toLowerCase() === item.name.toLowerCase();
                  const itemIndex = allVisibleItems.findIndex(
                    (it) => it.type === "suggested" && it.name === item.name,
                  );
                  const isHighlighted = itemIndex === highlightedIndex;

                  return (
                    <Button
                      key={`sug-${item.name}`}
                      type="button"
                      role="option"
                      variant="ghost"
                      aria-selected={isChecked}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleSelect(item)}
                      className={cn(
                        "relative flex h-auto w-full cursor-pointer justify-start items-center gap-2 rounded-[7px] py-1.5 pl-2.5 pr-7 text-xs font-medium text-ink outline-none select-none transition-all duration-150 border-0 hover:bg-sand/80 hover:text-ink hover:translate-x-0.5 dark:text-foreground dark:hover:bg-muted/30 shadow-none hover:shadow-none",
                        isHighlighted &&
                          "bg-sand/80 text-ink translate-x-0.5 dark:bg-muted/30",
                        isChecked &&
                          "bg-emerald-50 text-[#0F5132] font-semibold dark:bg-emerald-950/40 dark:text-emerald-300",
                      )}
                    >
                      <Store className="size-3 text-stone/50 dark:text-muted-foreground shrink-0" />
                      <span className="truncate">{item.name}</span>
                      {isChecked && (
                        <span className="absolute right-2 flex size-3.5 items-center justify-center text-[#0F5132] dark:text-emerald-400">
                          <Check className="size-3.5" />
                        </span>
                      )}
                    </Button>
                  );
                })}
              </div>
            </div>
          )}

          {existingList.length > 0 && (
            <div className="mb-1">
              <div className="px-2 py-1 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                Store Categories
              </div>
              <div className="space-y-0.5">
                {existingList.map((item) => {
                  const isChecked =
                    value.toLowerCase() === item.name.toLowerCase();
                  const itemIndex = allVisibleItems.findIndex(
                    (it) => it.type === "existing" && it.name === item.name,
                  );
                  const isHighlighted = itemIndex === highlightedIndex;

                  return (
                    <Button
                      key={`store-${item.id ?? item.name}`}
                      type="button"
                      role="option"
                      variant="ghost"
                      aria-selected={isChecked}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleSelect(item)}
                      className={cn(
                        "relative flex h-auto w-full cursor-pointer justify-start items-center gap-2 rounded-[7px] py-1.5 pl-2.5 pr-7 text-xs font-medium text-ink outline-none select-none transition-all duration-150 border-0 hover:bg-sand/80 hover:text-ink hover:translate-x-0.5 dark:text-foreground dark:hover:bg-muted/30 shadow-none hover:shadow-none",
                        isHighlighted &&
                          "bg-sand/80 text-ink translate-x-0.5 dark:bg-muted/30",
                        isChecked &&
                          "bg-emerald-50 text-[#0F5132] font-semibold dark:bg-emerald-950/40 dark:text-emerald-300",
                      )}
                    >
                      <Tag className="size-3 text-stone/50 dark:text-muted-foreground shrink-0" />
                      <span className="truncate">{item.name}</span>
                      {isChecked && (
                        <span className="absolute right-2 flex size-3.5 items-center justify-center text-[#0F5132] dark:text-emerald-400">
                          <Check className="size-3.5" />
                        </span>
                      )}
                    </Button>
                  );
                })}
              </div>
            </div>
          )}

          {filtered.length === 0 && !normalizedCustom && (
            <div className="py-5 text-center text-xs text-muted-foreground">
              No matching categories found. Type a name to create one.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
