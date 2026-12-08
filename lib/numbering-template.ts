export type TNumberingDate = "none" | "year" | "month" | "day";

export interface ISimpleNumbering {
  hasPrefix: boolean;
  branch: boolean;
  date: TNumberingDate;
  digits: number;
}

export const NUMBERING_DIGIT_CHOICES = [3, 4, 5, 6] as const;

export const SKU_NAME_TEMPLATE = "{NAME:4}-{OPT:3}-{RAND:4}";

export const BARCODE_PRESETS = [
  { template: "20{RAND:10}{CHECK}", title: "13 digits", description: "Standard shop barcode. Works with every scanner." },
  { template: "2{RAND:10}{CHECK}", title: "12 digits", description: "Shorter code for labels printed in the shop." },
  { template: "2{RAND:6}{CHECK}", title: "8 digits", description: "Very short, for small items and tiny labels." },
] as const;

export type TNumberingPiece = { kind: "text"; value: string } | { kind: "token"; name: string; size: number | null };

export interface INumberingPieceOption {
  name: string;
  label: string;
  example: string;
  defaultSize: number | null;
  only?: "sku" | "barcode";
}

export const NUMBERING_PIECE_OPTIONS: INumberingPieceOption[] = [
  { name: "SEQ", label: "Counter", example: "00042", defaultSize: 5 },
  { name: "RAND", label: "Random characters", example: "7K2M", defaultSize: 4 },
  { name: "BRANCH", label: "Branch code", example: "OSU", defaultSize: null },
  { name: "YYYY", label: "Year", example: "2026", defaultSize: null },
  { name: "YY", label: "Short year", example: "26", defaultSize: null },
  { name: "MM", label: "Month", example: "11", defaultSize: null },
  { name: "DD", label: "Day", example: "10", defaultSize: null },
  { name: "NAME", label: "Product name", example: "PARA", defaultSize: 4, only: "sku" },
  { name: "OPT", label: "Option", example: "500", defaultSize: 3, only: "sku" },
  { name: "CHECK", label: "Check digit", example: "7", defaultSize: null, only: "barcode" },
  { name: "PREFIX", label: "Starting text", example: "INV", defaultSize: null },
];

const BARCODE_PIECES = ["SEQ", "RAND", "CHECK"];
const PIECE_TOKEN = /\{([A-Z]+)(?::(\d+))?\}/g;
const MAX_PIECE_SIZE = 12;

export function numberingPieceOptionsFor(type: string): INumberingPieceOption[] {
  if (type === "barcode") return NUMBERING_PIECE_OPTIONS.filter((option) => BARCODE_PIECES.includes(option.name));
  return NUMBERING_PIECE_OPTIONS.filter((option) => !option.only || option.only === type);
}

export function cleanNumberingText(value: string, digitsOnly: boolean): string {
  return digitsOnly ? value.replace(/\D/g, "") : value.toUpperCase().replace(/[^A-Z0-9\-_/.#]/g, "");
}

export function clampPieceSize(size: number): number {
  return Math.min(MAX_PIECE_SIZE, Math.max(1, Math.round(size)));
}

export function parseNumberingPieces(template: string): TNumberingPiece[] {
  const pieces: TNumberingPiece[] = [];
  let cursor = 0;
  for (const match of template.toUpperCase().matchAll(PIECE_TOKEN)) {
    const index = match.index ?? 0;
    if (index > cursor) pieces.push({ kind: "text", value: template.slice(cursor, index).toUpperCase() });
    pieces.push({ kind: "token", name: match[1], size: match[2] ? Number(match[2]) : null });
    cursor = index + match[0].length;
  }
  if (cursor < template.length) pieces.push({ kind: "text", value: template.slice(cursor).toUpperCase() });
  return pieces;
}

export function buildNumberingPieces(pieces: readonly TNumberingPiece[]): string {
  return pieces
    .map((piece) => {
      if (piece.kind === "text") return piece.value.replace(/[{}]/g, "");
      return piece.size === null ? `{${piece.name}}` : `{${piece.name}:${piece.size}}`;
    })
    .join("");
}

const DATE_PARTS: Record<Exclude<TNumberingDate, "none">, string> = {
  year: "{YYYY}",
  month: "{YYYY}{MM}",
  day: "{YY}{MM}{DD}",
};

const SEQUENCE_PART = /^\{SEQ(?::(\d+))?\}$/;
const DEFAULT_SEQUENCE_DIGITS = 4;

export function buildSimpleNumbering(options: ISimpleNumbering): string {
  const parts: string[] = [];
  if (options.hasPrefix) parts.push("{PREFIX}");
  if (options.branch) parts.push("{BRANCH}");
  if (options.date !== "none") parts.push(DATE_PARTS[options.date]);
  parts.push(`{SEQ:${options.digits}}`);
  return parts.join("-");
}

export function parseSimpleNumbering(template: string): ISimpleNumbering | null {
  const parts = template.trim().toUpperCase().split("-");
  const sequence = SEQUENCE_PART.exec(parts.pop() ?? "");
  if (!sequence) return null;

  const digits = sequence[1] ? Number(sequence[1]) : DEFAULT_SEQUENCE_DIGITS;
  if (!NUMBERING_DIGIT_CHOICES.some((choice) => choice === digits)) return null;

  const options: ISimpleNumbering = { hasPrefix: false, branch: false, date: "none", digits };
  if (parts[0] === "{PREFIX}") {
    options.hasPrefix = true;
    parts.shift();
  }
  if (parts[0] === "{BRANCH}") {
    options.branch = true;
    parts.shift();
  }
  const date = (Object.keys(DATE_PARTS) as Exclude<TNumberingDate, "none">[]).find((key) => DATE_PARTS[key] === parts[0]);
  if (date) {
    options.date = date;
    parts.shift();
  }
  return parts.length === 0 ? options : null;
}
