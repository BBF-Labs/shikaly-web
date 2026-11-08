import type { IProductOption, TVariantOptionValues } from "@/interface";

export type TOptionSelection = TVariantOptionValues;

interface IOptioned {
  option_values: TVariantOptionValues;
}

export interface IOptionValueState {
  /** Some variant has this value together with the rest of the current selection. */
  exists: boolean;
  /** At least one of those variants can be bought. */
  available: boolean;
}

/** The variant whose option values are exactly `selection`, if there is one. */
export function findVariantBySelection<V extends IOptioned>(options: IProductOption[], variants: V[], selection: TOptionSelection): V | null {
  const names = options.map((option) => option.name);
  if (names.length === 0 || names.some((name) => !selection[name])) return null;
  return variants.find((variant) => names.every((name) => variant.option_values[name] === selection[name])) ?? null;
}

/** How a value chip should look given the other choices already made: missing, sold out, or ready. */
export function optionValueState<V extends IOptioned>(
  variants: V[],
  selection: TOptionSelection,
  optionName: string,
  value: string,
  isAvailable: (variant: V) => boolean,
): IOptionValueState {
  const others = Object.entries(selection).filter(([name]) => name !== optionName);
  const matching = variants.filter(
    (variant) =>
      variant.option_values[optionName] === value && others.every(([name, chosen]) => !chosen || variant.option_values[name] === chosen),
  );
  return { exists: matching.length > 0, available: matching.some(isAvailable) };
}

/** The selection the picker starts with: the first variant that can be bought, else the first. */
export function defaultSelection<V extends IOptioned>(variants: V[], isAvailable: (variant: V) => boolean): TOptionSelection {
  const start = variants.find(isAvailable) ?? variants[0];
  return start ? { ...start.option_values } : {};
}

/** Whether an option holds colour names, so the picker shows swatches before the other chips. */
export function isColourOption(name: string): boolean {
  return /^(colou?r|shade)$/i.test(name.trim());
}

const COLOUR_SWATCHES: Record<string, string> = {
  red: "#d93a2f",
  blue: "#2f6fd9",
  green: "#2f9d57",
  black: "#1b1b1b",
  white: "#f6f6f2",
  yellow: "#f2c230",
  orange: "#f08a2c",
  purple: "#7a4fd1",
  pink: "#ec6fa5",
  brown: "#7a5236",
  grey: "#8b8f94",
  gray: "#8b8f94",
  silver: "#c4c8cc",
  gold: "#d6b25e",
  navy: "#1f2f5c",
  coral: "#ff6b4a",
  cream: "#f3ead3",
  beige: "#d9c7a5",
};

/** A swatch colour for a colour name we know, else null (the chip then shows text only). */
export function swatchColour(value: string): string | null {
  return COLOUR_SWATCHES[value.trim().toLowerCase()] ?? null;
}
