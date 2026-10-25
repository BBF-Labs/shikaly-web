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

export interface IShopProduct {
  id: string;
  name: string;
  unit: string | null;
  category: string | null;
  price_minor: number;
  currency: string;
  in_stock: boolean;
}

export interface IShopProductsPage {
  items: IShopProduct[];
  has_more: boolean;
}

export interface IShopCartLine {
  product: IShopProduct;
  quantity: number;
}
