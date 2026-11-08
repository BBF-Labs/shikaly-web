import type { IProductOption, TVariantOptionValues } from "./product-variants.interface";

export interface IShopCategory {
  id: string;
  name: string;
}

export interface IShop {
  store_name: string;
  currency: string;
  self_checkout: boolean;
  categories: IShopCategory[];
}

export interface IShopVariant {
  id: string;
  /** The option values joined for people, e.g. "Red / 128GB"; empty for a product with no options. */
  label: string;
  option_values: TVariantOptionValues;
  sku: string | null;
  price_minor: number;
  in_stock: boolean;
  image_url: string | null;
  /** Every photo for this variant: its own first, then ones matching its options, then the product's. */
  media: string[];
}

export interface IShopProduct {
  id: string;
  name: string;
  unit: string | null;
  category: string | null;
  options: IProductOption[];
  /** The lowest variant price. */
  price_minor: number;
  currency: string;
  in_stock: boolean;
  image_url: string | null;
  /** Every photo of the product, general ones first. */
  media: string[];
  variants: IShopVariant[];
}

export interface IShopProductsPage {
  items: IShopProduct[];
  has_more: boolean;
}

/** A shopper's cart line: the variant they picked, keyed by its id. */
export interface IShopCartLine {
  product: IShopProduct;
  variant: IShopVariant;
  quantity: number;
}
