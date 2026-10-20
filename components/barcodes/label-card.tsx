import { labelSymbologyFor, type TLabelLayoutId } from "@/lib";
import { cn } from "@/lib/utils";

import { BarcodeSvg } from "./barcode-svg";
import { useBusinessCurrency } from "@/hooks/use-business-currency";

/** Units that read as "each" and so don't get a "/ unit" after the price. */
const COUNTED_UNITS = new Set([
  "piece",
  "pieces",
  "pc",
  "pcs",
  "each",
  "unit",
  "item",
]);

/**
 * The backend label templates' type and spacing (`documents.labels.thermal_80mm` / `a4_sheet` and
 * the shared `label-content` partial), so the preview and the printout match the PDF exactly.
 */
const LABEL_STYLES = {
  thermal: {
    biz: { fontSize: "5pt", letterSpacing: "0.2px" },
    name: { fontSize: "7pt", marginTop: "0.3pt" },
    barHeight: "5mm",
    barMarginTop: "1pt",
    barText: { fontSize: "4.5pt", letterSpacing: "0.8px" },
    footMarginTop: "1.5pt",
    price: "11pt",
    sku: {
      fontSize: "5.5pt",
      paddingTop: "4pt",
      verticalAlign: "top" as const,
    },
    exp: "5.5pt",
  },
  a4: {
    biz: { fontSize: "4.5pt", letterSpacing: "0.1px" },
    name: { fontSize: "7pt", marginTop: "0.5pt", lineHeight: 1.05 },
    barHeight: "7.5mm",
    barMarginTop: "0.8mm",
    barText: { fontSize: "4.5pt", letterSpacing: "0.8px", marginTop: "0.3pt" },
    footMarginTop: "0.8mm",
    price: "12pt",
    sku: { fontSize: "6pt", paddingTop: "0", verticalAlign: "bottom" as const },
    exp: "5.5pt",
  },
} as const;

export interface LabelCardProps {
  businessName: string;
  title: string;
  priceMinor?: number | null;
  /** The product's unit of measure; loose goods show "/ kg", "/ yard", … after the price. */
  unit?: string | null;
  sku?: string | null;
  /** Pre-formatted MM/YY, shown as "Exp MM/YY" when set. */
  expiry?: string | null;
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
  const safeMinor =
    typeof priceMinor === "number" && Number.isFinite(priceMinor)
      ? priceMinor
      : 0;
  const price = formatPrice(safeMinor);
  const normalized = unit?.trim().toLowerCase();
  return normalized && !COUNTED_UNITS.has(normalized)
    ? `${price} / ${normalized}`
    : price;
}

/**
 * One label, laid out like the backend's `label-content` partial: business name in caps, bold
 * product name, centred barcode with its digits, bold price on the left and the SKU on the right.
 * Thermal labels sit on a hairline card; A4 labels have dashed cut lines.
 */
export function LabelCard({
  businessName,
  title,
  priceMinor,
  unit,
  sku,
  expiry,
  barcode,
  size,
  forPrint = false,
  className,
}: LabelCardProps) {
  const { format: formatPrice } = useBusinessCurrency();
  const drawable = barcode ? labelSymbologyFor(barcode) : null;
  const style = LABEL_STYLES[size];
  const priceFormatted = labelPrice(priceMinor, unit, formatPrice);
  const isThermal = size === "thermal";

  const body = (
    <div
      style={{
        fontFamily: "'DejaVu Sans', Arial, sans-serif",
        color: "#000000",
      }}
    >
      <div
        style={{
          ...style.biz,
          fontWeight: "bold",
          textTransform: "uppercase",
          textAlign: "left",
          lineHeight: 1.1,
          whiteSpace: "nowrap",
          overflow: "hidden",
        }}
      >
        {businessName}
      </div>
      <div
        style={{
          ...style.name,
          fontWeight: "bold",
          textAlign: "left",
          lineHeight: 1.1,
        }}
      >
        {title}
      </div>
      {drawable ? (
        <>
          <div style={{ textAlign: "center", marginTop: style.barMarginTop }}>
            <BarcodeSvg
              value={drawable.value}
              symbology={drawable.symbology}
              barHeight={28}
              showText={false}
              className="mx-auto max-w-full"
              style={{ height: style.barHeight, width: "auto" }}
            />
          </div>
          {barcode ? (
            <div
              style={{
                ...style.barText,
                fontFamily: "'DejaVu Sans Mono', ui-monospace, monospace",
                textAlign: "center",
                lineHeight: 1,
              }}
            >
              {barcode}
            </div>
          ) : null}
        </>
      ) : null}
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          marginTop: style.footMarginTop,
        }}
      >
        <tbody>
          <tr>
            <td
              style={{
                padding: 0,
                fontSize: style.price,
                fontWeight: "bold",
                lineHeight: 1.1,
                verticalAlign: "top",
              }}
            >
              {priceFormatted}
            </td>
            <td
              style={{
                padding: 0,
                paddingTop: style.sku.paddingTop,
                fontSize: style.sku.fontSize,
                textAlign: "right",
                verticalAlign: style.sku.verticalAlign,
                fontFamily: "'DejaVu Sans Mono', ui-monospace, monospace",
              }}
            >
              {sku ?? ""}
            </td>
          </tr>
          {expiry ? (
            <tr>
              <td
                colSpan={2}
                style={{
                  padding: 0,
                  fontSize: style.exp,
                  textAlign: "right",
                  fontFamily: "'DejaVu Sans Mono', ui-monospace, monospace",
                }}
              >
                Exp {expiry}
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );

  if (isThermal) {
    return (
      <article
        aria-label={`Label: ${title}`}
        data-label-card=""
        className={cn(
          "flex items-center justify-center bg-white",
          forPrint && "h-full w-full",
          className,
        )}
        style={{
          width: forPrint ? undefined : "80mm",
          height: forPrint ? undefined : "25mm",
          maxWidth: "100%",
        }}
      >
        <div
          style={{
            width: "46mm",
            height: "23mm",
            padding: "1mm 2mm",
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              background: "#FFFFFF",
              border: "0.4pt solid #D4D4D4",
              borderRadius: "2mm",
              padding: "1.2mm 1.6mm",
              height: "100%",
              boxSizing: "border-box",
              overflow: "hidden",
            }}
          >
            {body}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      aria-label={`Label: ${title}`}
      data-label-card=""
      className={cn(
        "bg-white",
        forPrint && "h-full w-full overflow-hidden",
        className,
      )}
      style={{
        width: forPrint ? undefined : "50mm",
        height: forPrint ? undefined : "25mm",
        padding: "1mm 1.5mm",
        border: "1px dashed #888888",
        boxSizing: "border-box",
        overflow: "hidden",
      }}
    >
      {body}
    </article>
  );
}
