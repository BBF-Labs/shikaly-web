import type { IApiEnvelope, IShop, IShopProductsPage } from "@/interface";
import { SHOP_ENDPOINTS } from "@/lib";
import Axios from "@/utils/axios";

export async function getShopRequest(code: string): Promise<IShop> {
  const res = await Axios.get<IApiEnvelope<IShop>>(SHOP_ENDPOINTS.shop(code));
  return res.data.data;
}

export async function getShopProductsRequest(code: string, params: { q?: string; category?: string; page: number }): Promise<IShopProductsPage> {
  const res = await Axios.get<IApiEnvelope<IShopProductsPage>>(SHOP_ENDPOINTS.products(code), { params });
  return res.data.data;
}
