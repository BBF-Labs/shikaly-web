import type {
  IApiEnvelope,
  IPayCheckout,
  IPayCheckoutRequest,
  IPayLink,
  IPayLinkStatus,
  IPayLookupRequest,
  IPayLookupResult,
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

/** `POST /v1/pay/lookup` — public; finds a link from the store code, order number and last 4 phone digits. */
export async function lookupPayLinkRequest(body: IPayLookupRequest): Promise<IPayLookupResult> {
  const res = await Axios.post<IApiEnvelope<IPayLookupResult>>(PAY_ENDPOINTS.lookup, body);
  return res.data.data;
}
