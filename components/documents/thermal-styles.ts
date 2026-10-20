/**
 * The backend's thermal template styles (`documents.partials.thermal-styles` plus each template's own
 * rules), scoped under `.shk-thermal` so the preview and the printout match the PDF exactly.
 */
export const THERMAL_CONTENT_WIDTH_MM = 74;
export const THERMAL_PAPER_WIDTH_MM = 80;

export const THERMAL_CSS = `
.shk-thermal { background:#FFFFFF; margin:0 auto; padding:4px 0 16px; width:100%; max-width:${THERMAL_CONTENT_WIDTH_MM}mm; font-family:'DejaVu Sans Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace; font-size:8px; line-height:1.35; color:#000000; box-sizing:border-box; }
.shk-thermal * { box-sizing:border-box; }
.shk-thermal table { width:100%; border-collapse:collapse; }
.shk-thermal td, .shk-thermal th { vertical-align:top; padding:1.5px 0; font-size:8px; }
.shk-thermal .c { text-align:center; }
.shk-thermal .r { text-align:right; }
.shk-thermal .b { font-weight:bold; }
.shk-thermal .name { font-size:11px; font-weight:bold; text-transform:uppercase; }
.shk-thermal .title { font-size:10px; font-weight:bold; letter-spacing:1px; }
.shk-thermal .sm { font-size:7px; }
.shk-thermal .dash { border-top:1px dashed #000000; margin:5px 0; }
.shk-thermal .solid { border-top:1px solid #000000; margin:5px 0; }
.shk-thermal .grand td { font-size:10px; font-weight:bold; border-top:1px solid #000000; border-bottom:1px solid #000000; padding:3px 0; }
.shk-thermal .total td { font-size:11px; font-weight:bold; padding:4px 0; }
.shk-thermal .qr { text-align:center; margin-top:6px; }
.shk-thermal .qr img { width:80px; height:80px; }
.shk-thermal .sig { border-bottom:1px solid #000000; height:18px; margin-top:8px; }
.shk-thermal .brand { font-family:'Space Grotesk',Arial,sans-serif; }

.shk-thermal.rcpt { font-size:9px; }
.shk-thermal.rcpt td { font-size:9px; padding:1px 0; }
.shk-thermal.rcpt .sep { border-top:1px dashed #000000; height:0; margin:7px 10px; font-size:0; line-height:0; }
.shk-thermal.rcpt .sales-title { text-align:center; font-size:10px; font-weight:bold; letter-spacing:0.5px; margin-top:6px; }
.shk-thermal.rcpt .meta { text-align:center; font-size:9px; margin-top:6px; }
.shk-thermal.rcpt .item-name { padding-top:5px; font-weight:normal; }
.shk-thermal.rcpt .total td { font-size:12px; font-weight:bold; padding:5px 0; }
.shk-thermal.rcpt .foot { text-align:center; font-size:8px; margin-top:2px; }

.shk-thermal.refund .refund-title { font-size:12px; font-weight:bold; text-align:center; margin:2px 0 6px; }
.shk-thermal.refund .meta div { margin:0; line-height:1.5; }
.shk-thermal.refund .item-name { font-weight:bold; padding-top:4px; }
.shk-thermal.refund .item-row td { padding:2px 0; }
.shk-thermal.refund .note td { padding:1px 0; }
.shk-thermal.refund .refund-total td { font-size:12px; font-weight:bold; padding:4px 0; }
.shk-thermal.refund .block { margin-top:4px; }

.shk-thermal.zrep .name { font-size:11px; font-weight:bold; text-transform:none; }
.shk-thermal.zrep .branch { font-size:8px; }
.shk-thermal.zrep .title { font-size:10px; font-weight:bold; letter-spacing:0; }
.shk-thermal.zrep .kv { font-size:8px; line-height:1.5; }
.shk-thermal.zrep .dash { border-top:1px dashed #000000; margin:6px 6mm; }
.shk-thermal.zrep .sec { font-weight:bold; margin-top:2px; }
.shk-thermal.zrep .grand td { font-size:11px; font-weight:bold; border:none; padding:3px 0; }
.shk-thermal.zrep .sig { border-bottom:1px solid #000000; height:14px; margin-top:0; }
`;
