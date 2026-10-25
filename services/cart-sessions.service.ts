import type { IApiEnvelope, ICartOpsRequest, ICartSession, ICartSessionSnapshot } from "@/interface";
import { CART_SESSION_ENDPOINTS, unwrapArray } from "@/lib";
import Axios from "@/utils/axios";

/** `GET /v1/pos/cart-sessions` — customer carts waiting for a cashier, plus the ones being served. */
export async function listCartSessionsRequest(statuses?: string[]): Promise<ICartSession[]> {
  const res = await Axios.get<IApiEnvelope<ICartSession[]>>(CART_SESSION_ENDPOINTS.base, { params: statuses ? { statuses } : undefined });
  return unwrapArray<ICartSession>(res.data);
}

/** `GET /v1/pos/cart-sessions/{id}` — pass `since` to learn cheaply whether anything changed. */
export async function getCartSessionRequest(id: string, since?: number): Promise<ICartSessionSnapshot> {
  const res = await Axios.get<IApiEnvelope<ICartSessionSnapshot>>(CART_SESSION_ENDPOINTS.one(id), { params: since === undefined ? undefined : { since } });
  return res.data.data;
}

/** `POST /v1/pos/cart-sessions/{id}/ops` — line-level edits, merged on the server. */
export async function applyCartOpsRequest(id: string, body: ICartOpsRequest): Promise<ICartSession> {
  const res = await Axios.post<IApiEnvelope<ICartSession>>(CART_SESSION_ENDPOINTS.ops(id), body);
  return res.data.data;
}

async function post(url: string, body?: Record<string, unknown>): Promise<ICartSession> {
  const res = await Axios.post<IApiEnvelope<ICartSession>>(url, body ?? {});
  return res.data.data;
}

export const claimCartSessionRequest = (id: string) => post(CART_SESSION_ENDPOINTS.claim(id));
export const releaseCartSessionRequest = (id: string) => post(CART_SESSION_ENDPOINTS.release(id));
export const approveCartSessionRequest = (id: string) => post(CART_SESSION_ENDPOINTS.approve(id));
export const startCartPaymentRequest = (id: string) => post(CART_SESSION_ENDPOINTS.startPayment(id));
export const takeBackCartPaymentRequest = (id: string) => post(CART_SESSION_ENDPOINTS.takeBack(id));
export const cancelCartSessionRequest = (id: string) => post(CART_SESSION_ENDPOINTS.cancel(id));
export const completeCartSessionRequest = (id: string, orderId?: string | null) => post(CART_SESSION_ENDPOINTS.complete(id), orderId ? { order_id: orderId } : undefined);
