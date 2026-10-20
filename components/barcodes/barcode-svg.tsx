import { useMemo } from "react";

import {
  barcodeGeometry,
  type IBarcodeGeometry,
  type TBarcodeSymbology,
} from "@/lib";
import { cn } from "@/lib/utils";

/** EAN guard bars run this many modules down into the digit band. */
const GUARD_EXTENSION = 5;
/** Digit height: ~3 mm at the nominal 0.33 mm module, the GS1 human-readable size. */
const EAN_FONT_SIZE = 9;
const CODE128_FONT_SIZE = 8;
/** Space under the bars for the human-readable line. */
const TEXT_BAND = 10;
const DEFAULT_BAR_HEIGHT = 40;

export interface BarcodeSvgProps {
  value: string;
  symbology: TBarcodeSymbology;
  /** Height of the bars in modules (one module = the narrowest bar). */
  barHeight?: number;
  /** Print the value under the bars (EAN-13 in its 1 + 6 + 6 grouping). */
  showText?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

function safeGeometry(
  value: string,
  symbology: TBarcodeSymbology,
): IBarcodeGeometry | null {
  try {
    return barcodeGeometry(value, symbology);
  } catch {
    return null;
  }
}

/**
 * A barcode as vector SVG: one rect per bar in module units, so it stays crisp at any print size
 * or zoom. Width follows the container; height follows the aspect ratio.
 */
export function BarcodeSvg({
  value,
  symbology,
  barHeight = DEFAULT_BAR_HEIGHT,
  showText = true,
  className,
  style,
}: BarcodeSvgProps) {
  const geometry = useMemo(
    () => safeGeometry(value, symbology),
    [value, symbology],
  );

  if (!geometry) {
    return (
      <div
        role="img"
        aria-label={`Can't draw barcode ${value}`}
        className={cn(
          "flex items-center justify-center rounded border border-dashed border-alert-ink/50 text-[0.6rem] text-alert-ink",
          className,
        )}
      >
        Invalid barcode
      </div>
    );
  }

  const isEan = geometry.symbology === "ean13";
  const height = barHeight + (showText ? TEXT_BAND : 0);
  const fontSize = isEan ? EAN_FONT_SIZE : CODE128_FONT_SIZE;

  return (
    <svg
      role="img"
      aria-label={`${isEan ? "EAN-13" : "Code-128"} barcode ${geometry.value}`}
      viewBox={`0 0 ${geometry.width} ${height}`}
      shapeRendering="crispEdges"
      className={cn("block h-auto w-full", className)}
      style={style}
    >
      <rect x={0} y={0} width={geometry.width} height={height} fill="#fff" />
      <g fill="#000">
        {geometry.bars.map((bar) => (
          <rect
            key={bar.x}
            x={bar.x}
            y={0}
            width={bar.width}
            height={
              bar.guard && showText ? barHeight + GUARD_EXTENSION : barHeight
            }
          />
        ))}
      </g>
      {showText && (
        <g
          aria-hidden="true"
          fill="#000"
          fontSize={fontSize}
          textAnchor="middle"
          className="font-body"
          style={{ fontVariantNumeric: "tabular-nums" }}
        >
          {geometry.glyphs.map((glyph, index) => (
            <text
              key={`${glyph.x}-${index}`}
              x={glyph.x}
              y={barHeight + fontSize}
            >
              {glyph.text}
            </text>
          ))}
        </g>
      )}
    </svg>
  );
}
