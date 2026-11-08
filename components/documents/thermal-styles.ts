import type { TPaperWidthMm } from "@/interface";

// The backend's `documents.partials.thermal-styles` (see shikaly-docs/pages/thermal-receipt-spec.md),
// scoped under `.shk-thermal`, so the on-screen slip and the browser printout match the PDF.
// The page is the paper roll; the content sits on the head's printable width, centred.
export const THERMAL_DEFAULT_PAPER_WIDTH_MM: TPaperWidthMm = 80;

const PRINTABLE_WIDTH_MM: Record<TPaperWidthMm, number> = { 80: 72, 58: 48 };

export function thermalPrintableWidthMm(paperWidthMm: TPaperWidthMm): number {
  return PRINTABLE_WIDTH_MM[paperWidthMm];
}

export function thermalCss(paperWidthMm: TPaperWidthMm): string {
  const compact = paperWidthMm === 58;
  const body = compact ? 10 : 11;

  return `
.shk-thermal { background:#FFFFFF; margin:0 auto; padding:8px 0 16px; width:${thermalPrintableWidthMm(paperWidthMm)}mm; max-width:100%; font-family:'DejaVu Sans Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace; font-size:${body}px; line-height:1.4; color:#000000; box-sizing:border-box; }
.shk-thermal * { box-sizing:border-box; }
.shk-thermal table { width:100%; border-collapse:collapse; }
.shk-thermal td, .shk-thermal th { vertical-align:top; padding:2px 0; font-size:${body}px; }
.shk-thermal .c { text-align:center; }
.shk-thermal .r { text-align:right; white-space:nowrap; }
.shk-thermal .b { font-weight:bold; }
.shk-thermal .wordmark { margin-bottom:4px; }
.shk-thermal .wordmark img { height:20px; width:auto; display:inline-block; }
.shk-thermal .business-logo { max-height:44px; max-width:44mm; margin-bottom:4px; display:inline-block; }
.shk-thermal .brand-pill { display:inline-block; background:#000000; color:#FFFFFF; padding:2px 7px; font-size:10px; font-weight:bold; letter-spacing:1px; border-radius:3px; margin-bottom:6px; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
.shk-thermal .title { font-size:${compact ? 14 : 16}px; font-weight:bold; letter-spacing:-0.3px; margin-bottom:3px; }
.shk-thermal .subhead { font-size:${body}px; line-height:1.35; margin-bottom:2px; }
.shk-thermal .doc-title { font-size:13px; font-weight:bold; letter-spacing:1px; text-align:center; margin:2px 0; }
.shk-thermal .divider { border-top:1px dashed #000000; margin:7px 0; }
.shk-thermal .items th { font-size:${body}px; font-weight:bold; border-bottom:1px solid #000000; padding-bottom:4px; }
.shk-thermal .items td { padding-top:3px; padding-bottom:2px; }
.shk-thermal .items .col-qty { width:12%; text-align:center; }
.shk-thermal .items .col-price { width:24%; text-align:right; }
.shk-thermal .items .col-total { width:26%; text-align:right; }
.shk-thermal .item-name { font-size:${body + 1}px; font-weight:bold; padding-top:5px; }
.shk-thermal .item-tag { font-size:10px; font-weight:normal; margin-left:3px; }
.shk-thermal .item-sku { font-size:10px; overflow-wrap:anywhere; }
.shk-thermal .item-note { font-size:10px; }
.shk-thermal .totals td { padding:2px 0; }
.shk-thermal .totals td.r { width:1%; padding-left:6px; }
.shk-thermal .totals tr.grand td { font-size:${compact ? 14 : 15}px; font-weight:bold; padding:5px 0; border-top:1px solid #000000; border-bottom:1px solid #000000; }
.shk-thermal .section { font-size:${body}px; font-weight:bold; letter-spacing:0.5px; margin-bottom:2px; }
.shk-thermal .qr { text-align:center; margin-top:10px; }
.shk-thermal .qr img { width:96px; height:96px; display:block; margin:0 auto 3px; }
.shk-thermal .small { font-size:10px; }
.shk-thermal .footer-note { font-size:10px; line-height:1.4; margin-top:12px; text-align:center; }
.shk-thermal .policy-title { font-size:10px; font-weight:bold; letter-spacing:0.5px; margin-bottom:2px; }
.shk-thermal .powered { margin-top:8px; font-size:10px; text-align:center; }
.shk-thermal .powered img { height:13px; width:13px; vertical-align:middle; display:inline-block; }
.shk-thermal .sig { border-bottom:1px solid #000000; height:18px; }
`;
}
