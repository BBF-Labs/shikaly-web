import type { IProduct, IProductVariant } from "./products.interface";

export interface IProductOption {
  name: string;
  values: string[];
}

export type TVariantOptionValues = Record<string, string>;

export interface IVariant extends Omit<IProductVariant, "option_values" | "low_stock_threshold"> {
  option_values: TVariantOptionValues;
  low_stock_threshold: number | null;
}

export interface IProductWithVariants extends Omit<IProduct, "options" | "variants"> {
  options: IProductOption[];
  variants: IVariant[];
}

export interface IOptionCombination {
  option_values: TVariantOptionValues;
  label: string;
  exists: boolean;
  selected: boolean;
}

export interface IOptionsPreview {
  options: IProductOption[];
  combinations: IOptionCombination[];
  total: number;
  selected: number;
  limit: number;
}

export interface IProductCsvImportResult {
  imported: number;
  updated: number;
  failed: number;
  errors: string[];
}

export interface IProductCsvExport {
  filename: string;
  csv: string;
}
