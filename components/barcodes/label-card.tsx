import { labelSymbologyFor, type TLabelLayoutId } from "@/lib";
import { cn, formatGHS, initialsFromName } from "@/lib/utils";

import { BarcodeSvg } from "./barcode-svg";

/** Units that read as "each" and so don't get a "/ unit" after the price. */
const COUNTED_UNITS = new Set(["piece", "pieces", "pc", "pcs", "each", "unit", "item"]);

/**
 * Type and spacing per label size, in print units so the sticker matches the preview exactly.
 * Bar heights (in modules) are chosen so an EAN-13 spans the label's width in the space left.
 */
const SIZES = {
  thermal: {
    padding: "1.4mm 2mm 1.2mm",
    gap: "0.5mm",
    mark: "3.2mm",
    markText: "4.2pt",
    business: "5.4pt",
    price: "8pt",
    title: "6.4pt",
    barHeight: 22,
  },
  a4: {
    padding: "2.6mm 3.4mm 2.2mm",
    gap: "1mm",
    mark: "4.6mm",
    markText: "5.6pt",
    business: "7pt",
    price: "12pt",
    title: "9pt",
    barHeight: 24,
  },
} as const;

export interface LabelCardProps {
  businessName: string;
  title: string;
  priceMinor: number;
  /** The product's unit of measure; loose goods show "/ kg", "/ yard", … after the price. */
  unit?: string | null;
  /** The stored barcode, or null when the product doesn't have one yet. */
  barcode: string | null;
  size: TLabelLayoutId;
  className?: string;
}

/** The price as a shopper reads it on the sticker: "GHS 12.00 / kg". */
export function labelPrice(priceMinor: number, unit?: string | null): string {
  const price = formatGHS(priceMinor);
  const normalized = unit?.trim().toLowerCase();
  return normalized && !COUNTED_UNITS.has(normalized) ? `${price} / ${normalized}` : price;
}

/**
 * One sticker: the store's own mark and name, the item (two lines at most), its price and its
 * barcode. Fills its slot, which the sheet sizes in millimetres. Black on white: thermal heads and
 * office printers alike reproduce it.
 */
export function LabelCard({ businessName, title, priceMinor, unit, barcode, size, className }: LabelCardProps) {
  const scale = SIZES[size];
  const drawable = barcode ? labelSymbologyFor(barcode) : null;

  return (
    <article
      aria-label={`Label: ${title}`}
      data-label-card=""
      className={cn("flex h-full w-full flex-col overflow-hidden bg-white font-body text-black", className)}
      style={{ padding: scale.padding, gap: scale.gap }}
    >
      <div className="flex min-w-0 shrink-0 items-center justify-between" style={{ gap: scale.gap }}>
        <div className="flex min-w-0 items-center" style={{ gap: scale.gap }}>
          <span
            aria-hidden="true"
            className="flex shrink-0 items-center justify-center rounded-[0.6mm] bg-black font-display font-extrabold text-white"
            style={{ width: scale.mark, height: scale.mark, fontSize: scale.markText, lineHeight: 1 }}
          >
            {initialsFromName(businessName) || "•"}
          </span>
          <span className="truncate font-semibold" style={{ fontSize: scale.business, lineHeight: 1.1 }}>
            {businessName}
          </span>
        </div>
        <span
          className="shrink-0 font-display font-extrabold whitespace-nowrap tabular-nums"
          style={{ fontSize: scale.price, lineHeight: 1 }}
        >
          {labelPrice(priceMinor, unit)}
        </span>
      </div>

      <p className="line-clamp-2 shrink-0 font-semibold break-words" style={{ fontSize: scale.title, lineHeight: 1.15 }}>
        {title}
      </p>

      <div className="flex min-h-0 flex-1 items-end justify-center">
        {drawable ? (
          <BarcodeSvg
            value={drawable.value}
            symbology={drawable.symbology}
            barHeight={scale.barHeight}
            className="h-full max-h-full w-full"
          />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center rounded-[0.8mm] border border-dashed border-black/40 text-black/60"
            style={{ fontSize: scale.business }}
          >
            No barcode yet
          </div>
        )}
      </div>
    </article>
  );
}
