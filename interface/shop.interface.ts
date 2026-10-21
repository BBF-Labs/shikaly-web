export interface IShopCategory {
  id: string;
  name: string;
}

export interface IShop {
  store_name: string;
  currency: string;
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

export interface IShopCartRequest {
  lines: { product_id: string; quantity: number }[];
  phone?: string;
  note?: string;
}

export interface IShopCartSent {
  pickup_code: string;
  total_minor: number;
  currency: string;
  expires_at: string;
}

export interface ICustomerCartLine {
  product_id: string;
  name: string;
  quantity: number;
  total_minor: number;
}

export interface ICustomerCart {
  id: string;
  pickup_code: string;
  item_count: number;
  total_minor: number;
  currency: string;
  customer_phone: string | null;
  note: string | null;
  created_at: string | null;
  expires_at: string;
  lines: ICustomerCartLine[];
}
