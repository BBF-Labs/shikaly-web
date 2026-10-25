import type {
  IApiEnvelope,
  ICartOpsRequest,
  ICustomerCartPayment,
  ICustomerCartSession,
  ICustomerCartSnapshot,
  IStartedCustomerCart,
  ISubmitCustomerCartRequest,
  TCartSessionSource,
} from "@/interface";
import { CUSTOMER_CART_ENDPOINTS, SHOP_ENDPOINTS } from "@/lib";
import Axios from "@/utils/axios";

const tokenHeader = (token: string) => ({ headers: { "X-Cart-Token": token } });

/** `POST /v1/shop/{code}/cart-sessions` — starts a cart; the returned token is shown once. */
export async function startCustomerCartRequest(code: string, body: { source: Exclude<TCartSessionSource, "till">; name?: string; phone?: string; shift_id?: string }): Promise<IStartedCustomerCart> {
  const res = await Axios.post<IApiEnvelope<IStartedCustomerCart>>(SHOP_ENDPOINTS.cartSessions(code), body);
  return res.data.data;
}

/** `GET /v1/cart-sessions/{id}` — pass `since` to skip the payload when nothing changed. */
export async function getCustomerCartRequest(id: string, token: string, since?: number): Promise<ICustomerCartSnapshot> {
  const res = await Axios.get<IApiEnvelope<ICustomerCartSnapshot>>(CUSTOMER_CART_ENDPOINTS.one(id), { ...tokenHeader(token), params: since === undefined ? undefined : { since } });
  return res.data.data;
}

/** `POST /v1/cart-sessions/{id}/ops` — line-level edits, merged on the server. */
export async function applyCustomerCartOpsRequest(id: string, token: string, body: ICartOpsRequest): Promise<ICustomerCartSession> {
  const res = await Axios.post<IApiEnvelope<ICustomerCartSession>>(CUSTOMER_CART_ENDPOINTS.ops(id), body, tokenHeader(token));
  return res.data.data;
}

/** `POST /v1/cart-sessions/{id}/submit` — puts the cart on the till's waiting list. */
export async function submitCustomerCartRequest(id: string, token: string, body: ISubmitCustomerCartRequest): Promise<ICustomerCartSession> {
  const res = await Axios.post<IApiEnvelope<ICustomerCartSession>>(CUSTOMER_CART_ENDPOINTS.submit(id), body, tokenHeader(token));
  return res.data.data;
}

/** `POST /v1/cart-sessions/{id}/pay` — only when the store allows self-checkout; returns the online payment page. */
export async function payCustomerCartRequest(id: string, token: string, phone?: string): Promise<ICustomerCartPayment> {
  const res = await Axios.post<IApiEnvelope<ICustomerCartPayment>>(CUSTOMER_CART_ENDPOINTS.pay(id), phone ? { phone } : {}, tokenHeader(token));
  return res.data.data;
}

/** `POST /v1/cart-sessions/{id}/cancel` — only while nobody is serving it. */
export async function cancelCustomerCartRequest(id: string, token: string): Promise<ICustomerCartSession> {
  const res = await Axios.post<IApiEnvelope<ICustomerCartSession>>(CUSTOMER_CART_ENDPOINTS.cancel(id), {}, tokenHeader(token));
  return res.data.data;
}
