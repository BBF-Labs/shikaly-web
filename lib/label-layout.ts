/**
 * Print layouts for barcode labels (§21.7): a continuous thermal sticker roll and an A4 label
 * sheet. All sizes are millimetres, so print CSS reproduces them exactly.
 */

export type TLabelLayoutId = "thermal" | "a4";

export interface ILabelLayout {
  id: TLabelLayoutId;
  label: string;
  /** One-line description for the layout picker. */
  detail: string;
  pageWidthMm: number;
  pageHeightMm: number;
  /** `@page { size }` value. */
  pageSize: string;
  columns: number;
  rows: number;
  labelWidthMm: number;
  labelHeightMm: number;
  /** Space between the page edge and the first label. */
  marginTopMm: number;
  marginLeftMm: number;
}

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;
/** The backend's A4 sheet: four 50 x 25 mm labels across (200 mm) inside 5 mm side and 10 mm top margins. */
const A4_COLUMNS = 4;
const A4_LABEL_WIDTH_MM = 50;
const A4_LABEL_HEIGHT_MM = 25;
const A4_MARGIN_TOP_MM = 10;
const A4_MARGIN_LEFT_MM = 5;
const A4_ROWS = Math.floor(
  (A4_HEIGHT_MM - 2 * A4_MARGIN_TOP_MM) / A4_LABEL_HEIGHT_MM,
);

/** The backend's thermal roll: an 80 mm roll, one 50 x 25 mm label centred on each 25 mm page. */
const THERMAL_WIDTH_MM = 80;
const THERMAL_HEIGHT_MM = 25;

export const LABEL_LAYOUTS: Record<TLabelLayoutId, ILabelLayout> = {
  thermal: {
    id: "thermal",
    label: "Thermal roll",
    detail: "80 mm roll · 50 × 25 mm label",
    pageWidthMm: THERMAL_WIDTH_MM,
    pageHeightMm: THERMAL_HEIGHT_MM,
    pageSize: `${THERMAL_WIDTH_MM}mm ${THERMAL_HEIGHT_MM}mm`,
    columns: 1,
    rows: 1,
    labelWidthMm: THERMAL_WIDTH_MM,
    labelHeightMm: THERMAL_HEIGHT_MM,
    marginTopMm: 0,
    marginLeftMm: 0,
  },
  a4: {
    id: "a4",
    label: "A4 sheet",
    detail: `50 × 25 mm · ${A4_COLUMNS * A4_ROWS} per sheet`,
    pageWidthMm: A4_WIDTH_MM,
    pageHeightMm: A4_HEIGHT_MM,
    pageSize: "A4",
    columns: A4_COLUMNS,
    rows: A4_ROWS,
    labelWidthMm: A4_LABEL_WIDTH_MM,
    labelHeightMm: A4_LABEL_HEIGHT_MM,
    marginTopMm: A4_MARGIN_TOP_MM,
    marginLeftMm: A4_MARGIN_LEFT_MM,
  },
};

/** Most copies of one item in one print run. */
export const MAX_LABEL_COPIES = 500;

export function labelsPerPage(layout: ILabelLayout): number {
  return layout.columns * layout.rows;
}

/** One item to print and how many stickers of it. */
export interface ILabelRequest<T> {
  item: T;
  copies: number;
}

/** A page of labels; `null` is a slot left blank (already used on a part-used sheet). */
export type TLabelPage<T> = (T | null)[];

/**
 * Lays the requested copies out page by page, in the order given. `startPosition` (1-based) skips
 * the slots already peeled off the first sheet; it's ignored on a roll.
 */
export function paginateLabels<T>(
  requests: readonly ILabelRequest<T>[],
  layout: ILabelLayout,
  startPosition = 1,
): TLabelPage<T>[] {
  const perPage = labelsPerPage(layout);
  const skip =
    perPage > 1
      ? Math.min(Math.max(Math.trunc(startPosition) - 1, 0), perPage - 1)
      : 0;
  const slots: (T | null)[] = Array.from({ length: skip }, () => null);
  for (const { item, copies } of requests) {
    const count = Math.min(Math.max(Math.trunc(copies), 0), MAX_LABEL_COPIES);
    for (let i = 0; i < count; i += 1) slots.push(item);
  }
  if (slots.length === skip) return [];

  const pages: TLabelPage<T>[] = [];
  for (let i = 0; i < slots.length; i += perPage)
    pages.push(slots.slice(i, i + perPage));
  return pages;
}

/** Total stickers across the requests, after clamping each to 0…MAX_LABEL_COPIES. */
export function totalLabels<T>(requests: readonly ILabelRequest<T>[]): number {
  return requests.reduce(
    (sum, { copies }) =>
      sum + Math.min(Math.max(Math.trunc(copies), 0), MAX_LABEL_COPIES),
    0,
  );
}
