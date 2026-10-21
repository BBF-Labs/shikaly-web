import type { IApiEnvelope, ICustomerCart, IShop, IShopCartRequest, IShopCartSent, IShopProductsPage } from "@/interface";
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

export async function sendCustomerCartRequest(code: string, body: IShopCartRequest): Promise<IShopCartSent> {
  const res = await Axios.post<IApiEnvelope<IShopCartSent>>(SHOP_ENDPOINTS.carts(code), body);
  return res.data.data;
}

export async function listCustomerCartsRequest(): Promise<ICustomerCart[]> {
  const res = await Axios.get<IApiEnvelope<ICustomerCart[]>>(SHOP_ENDPOINTS.tillList);
  return res.data.data;
}

export async function acceptCustomerCartRequest(id: string): Promise<void> {
  await Axios.post(SHOP_ENDPOINTS.accept(id));
}

export async function dismissCustomerCartRequest(id: string): Promise<void> {
  await Axios.post(SHOP_ENDPOINTS.dismiss(id));
}
