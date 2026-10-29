import type {
  IApiEnvelope,
  IPayCheckout,
  IPayCheckoutRequest,
  IPayLink,
  IPayShare,
  IPayLinkStatus,
  IPayLookupRequest,
  IPayTrackDetail,
  IPayTrackSearch,
} from "@/interface";
import { createAttemptKeys, PAY_ENDPOINTS } from "@/lib";
import Axios from "@/utils/axios";

const payAttemptKeys = createAttemptKeys();

/** `GET /v1/pay/links/{token}` — public; the order summary a customer is about to pay. */
export async function getPayLinkRequest(token: string): Promise<IPayLink> {
  const res = await Axios.get<IApiEnvelope<IPayLink>>(PAY_ENDPOINTS.link(token));
  return res.data.data;
}

/** `GET /v1/pay/links/{token}/status` — public; where the payment stands. */
export async function getPayLinkStatusRequest(token: string): Promise<IPayLinkStatus> {
  const res = await Axios.get<IApiEnvelope<IPayLinkStatus>>(PAY_ENDPOINTS.status(token));
  return res.data.data;
}

/** `POST /v1/pay/links/{token}/checkout` — starts the charge. A retry of the same attempt reuses its Idempotency-Key. */
export async function checkoutPayLinkRequest({ token, ...body }: IPayCheckoutRequest & { token: string }): Promise<IPayCheckout> {
  const attempt = { token, body };
  const key = payAttemptKeys.keyFor("pay.checkout", attempt);
  const res = await Axios.post<IApiEnvelope<IPayCheckout>>(PAY_ENDPOINTS.checkout(token), body, {
    headers: { "Idempotency-Key": key },
  });
  payAttemptKeys.settle("pay.checkout", attempt);
  return res.data.data;
}

/** `POST /v1/pay/track` — public; the customer's orders, found by phone number or order number. */
export async function trackOrdersRequest(body: IPayLookupRequest): Promise<IPayTrackSearch> {
  const res = await Axios.post<IApiEnvelope<IPayTrackSearch>>(PAY_ENDPOINTS.track, body);
  return res.data.data;
}

/** `GET /v1/pay/track/{order}` — public, signed; where one order stands. */
export async function getOrderTrackingRequest(track: { order: string; query: string }): Promise<IPayTrackDetail> {
  const res = await Axios.get<IApiEnvelope<IPayTrackDetail>>(`${PAY_ENDPOINTS.trackOrder(track.order)}?${track.query}`);
  return res.data.data;
}

/** `POST /v1/pay/links/{token}/manual-claim` — public; tells the cashier the customer paid by their own MoMo. */
export async function submitManualClaimRequest(token: string): Promise<void> {
  await Axios.post(PAY_ENDPOINTS.manualClaim(token));
}

export async function resetPayLinkRequest(token: string): Promise<void> {
  await Axios.post(PAY_ENDPOINTS.reset(token));
}

/** `POST /v1/pay/links/{token}/split` — public; splits what is due into shares, each with its own link. */
export async function splitPayLinkRequest(token: string, shares: number[]): Promise<IPayShare[]> {
  const res = await Axios.post<IApiEnvelope<IPayShare[]>>(PAY_ENDPOINTS.split(token), { shares });
  return res.data.data;
}
