import { labelSymbologyFor, type TLabelLayoutId } from "@/lib";
import { cn } from "@/lib/utils";

import { BarcodeSvg } from "./barcode-svg";
import { useBusinessCurrency } from "@/hooks/use-business-currency";

/** Units that read as "each" and so don't get a "/ unit" after the price. */
const COUNTED_UNITS = new Set(["piece", "pieces", "pc", "pcs", "each", "unit", "item"]);

/**
 * Type and spacing per label size for physical print units (@media print).
 */
const PRINT_SIZES = {
  thermal: {
    padding: "1.2mm 2mm 1mm",
    gap: "0.4mm",
    business: "5.5pt",
    price: "7.5pt",
    title: "6.5pt",
    barcode: "5.5pt",
    barHeight: 22,
  },
  a4: {
    padding: "2.5mm 3mm 2mm",
    gap: "0.8mm",
    business: "7.5pt",
    price: "10pt",
    title: "9pt",
    barcode: "7pt",
    barHeight: 24,
  },
} as const;

export interface LabelCardProps {
  businessName: string;
  title: string;
  priceMinor?: number | null;
  /** The product's unit of measure; loose goods show "/ kg", "/ yard", … after the price. */
  unit?: string | null;
  /** The stored barcode, or null when the product doesn't have one yet. */
  barcode: string | null;
  size: TLabelLayoutId;
  /** True when rendering inside @page print sheets with exact millimetre units. */
  forPrint?: boolean;
  className?: string;
}

/** The price as a shopper reads it on the sticker: "GH₵12.00 / kg". */
export function labelPrice(
  priceMinor: number | null | undefined,
  unit: string | null | undefined,
  formatPrice: (minor: number) => string,
): string {
  const safeMinor = typeof priceMinor === "number" && Number.isFinite(priceMinor) ? priceMinor : 0;
  const price = formatPrice(safeMinor);
  const normalized = unit?.trim().toLowerCase();
  return normalized && !COUNTED_UNITS.has(normalized) ? `${price} / ${normalized}` : price;
}

/**
 * Realistic label card (§21.7):
 * Matches the reference prototype design with dashed border, green store name, item name,
 * crisp vector barcode, and bottom monospace barcode / price row.
 */
export function LabelCard({
  businessName,
  title,
  priceMinor,
  unit,
  barcode,
  size,
  forPrint = false,
  className,
}: LabelCardProps) {
  const { format: formatPrice } = useBusinessCurrency();
  const drawable = barcode ? labelSymbologyFor(barcode) : null;
  const printScale = PRINT_SIZES[size];
  const priceFormatted = labelPrice(priceMinor, unit, formatPrice);

  if (forPrint) {
    return (
      <article
        aria-label={`Label: ${title}`}
        data-label-card=""
        className={cn("flex h-full w-full flex-col justify-between overflow-hidden bg-white font-body text-black", className)}
        style={{ padding: printScale.padding, gap: printScale.gap }}
      >
        <div className="text-center font-bold text-black truncate" style={{ fontSize: printScale.business, lineHeight: 1.1 }}>
          {businessName}
        </div>
        <div className="text-center font-semibold text-black truncate" style={{ fontSize: printScale.title, lineHeight: 1.15 }}>
          {title}
        </div>
        <div className="flex min-h-0 flex-1 items-center justify-center">
          {drawable ? (
            <BarcodeSvg
              value={drawable.value}
              symbology={drawable.symbology}
              barHeight={printScale.barHeight}
              showText={false}
              className="h-full max-h-full w-full"
            />
          ) : (
            <div
              className="flex h-full w-full items-center justify-center rounded-[0.8mm] border border-dashed border-black/40 text-black/60"
              style={{ fontSize: printScale.barcode }}
            >
              No barcode
            </div>
          )}
        </div>
        <div className="flex items-center justify-between font-mono text-black" style={{ fontSize: printScale.barcode, lineHeight: 1 }}>
          <span className="truncate">{barcode ?? ""}</span>
          <b className="shrink-0">{priceFormatted}</b>
        </div>
      </article>
    );
  }

  return (
    <article
      aria-label={`Label: ${title}`}
      data-label-card=""
      className={cn(
        "group flex flex-col justify-between rounded-[10px] border border-dashed border-charcoal/25 bg-white p-2.5 text-center shadow-2xs transition-all hover:border-charcoal/40 hover:shadow-xs",
        className,
      )}
    >
      <div>
        <div className="text-[10px] font-bold tracking-tight text-forest truncate sm:text-[11px]">
          {businessName}
        </div>
        <div className="mt-0.5 text-xs font-semibold text-charcoal truncate" title={title}>
          {title}
        </div>
      </div>

      <div className="my-1.5 flex h-8 items-center justify-center">
        {drawable ? (
          <BarcodeSvg
            value={drawable.value}
            symbology={drawable.symbology}
            barHeight={28}
            showText={false}
            className="h-full max-h-8 w-full max-w-[130px]"
          />
        ) : (
          <div className="flex h-7 w-full items-center justify-center rounded border border-dashed border-charcoal/20 text-[10px] text-stone">
            No barcode
          </div>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-charcoal/5 pt-1 text-[10px] font-mono text-stone sm:text-[11px]">
        <span className="max-w-[85px] truncate">{barcode ?? "—"}</span>
        <b className="shrink-0 font-bold tabular-nums text-charcoal">{priceFormatted}</b>
      </div>
    </article>
  );
}
