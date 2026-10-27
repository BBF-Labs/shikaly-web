"use client";

import { ChevronDown, Search } from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export interface IVariantOption {
  /** The variant's id. */
  id: string;
  /** Product and variant, e.g. "iPhone XR, Red / 128GB". */
  name: string;
  sku?: string | null;
  barcode?: string | null;
  onHand?: number;
}

export interface VariantSelectProps {
  id?: string;
  options: IVariantOption[];
  value: string;
  onChange: (variantId: string) => void;
  placeholder?: string;
  disabled?: boolean;
  /** Ids that can't be picked, e.g. variants already on another line. */
  disabledIds?: ReadonlySet<string>;
  className?: string;
}

function matches(option: IVariantOption, term: string): boolean {
  const words = term.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const haystack = `${option.name} ${option.sku ?? ""} ${option.barcode ?? ""}`.toLowerCase();
  return words.every((word) => haystack.includes(word));
}

/** A searchable picker for one variant, by display name, SKU or barcode. */
export function VariantSelect({ id, options, value, onChange, placeholder = "Select a product", disabled, disabledIds, className }: VariantSelectProps) {
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState("");
  const selected = options.find((option) => option.id === value);
  const visible = useMemo(() => options.filter((option) => matches(option, term)), [options, term]);

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setTerm("");
      }}
    >
      <PopoverTrigger
        render={
          <Button
            id={id}
            type="button"
            variant="outline"
            disabled={disabled}
            aria-haspopup="listbox"
            className={cn("h-11 w-full justify-between gap-2 px-4 text-base font-medium", className)}
          />
        }
      >
        <span className={cn("min-w-0 flex-1 truncate text-left", !selected && "text-(--lp-muted)")}>{selected ? selected.name : placeholder}</span>
        <ChevronDown className="size-4 shrink-0 opacity-60" aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-(--anchor-width) min-w-72 gap-2 p-2">
        <Input
          type="search"
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          placeholder="Search by name, SKU or barcode"
          aria-label="Search products"
          autoComplete="off"
          leftIcon={<Search className="size-4 text-(--lp-muted)" aria-hidden="true" />}
          className="h-11 text-base"
        />
        <ul role="listbox" aria-label="Products" className="flex max-h-64 flex-col gap-0.5 overflow-y-auto">
          {visible.length === 0 ? (
            <li className="px-3 py-6 text-center text-sm text-(--lp-muted)">Nothing matches that search.</li>
          ) : (
            visible.map((option) => {
              const blocked = disabledIds?.has(option.id) && option.id !== value;
              return (
                <li key={option.id} role="option" aria-selected={option.id === value}>
                  <button
                    type="button"
                    disabled={blocked}
                    onClick={() => {
                      onChange(option.id);
                      setOpen(false);
                      setTerm("");
                    }}
                    className={cn(
                      "flex min-h-11 w-full items-center justify-between gap-3 rounded-[0.75rem] px-3 py-2 text-left text-base outline-none transition-colors hover:bg-(--lp-raise) focus-visible:ring-2 focus-visible:ring-(--lp-ink) disabled:pointer-events-none disabled:opacity-40",
                      option.id === value && "bg-(--lp-mint) text-(--lp-mint-ink)",
                    )}
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-medium [overflow-wrap:anywhere]">{option.name}</span>
                      {(option.sku || option.barcode) && (
                        <span className="block truncate font-mono text-sm text-(--lp-muted)">{option.sku || option.barcode}</span>
                      )}
                    </span>
                    {option.onHand !== undefined && <span className="shrink-0 font-mono text-sm tabular-nums">{option.onHand} on hand</span>}
                  </button>
                </li>
              );
            })
          )}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
