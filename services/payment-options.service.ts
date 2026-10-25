import type { IApiEnvelope, IPaymentOptions, IShiftSettings, IUpdatePaymentOptionsRequest } from "@/interface";
import { PAYMENT_OPTIONS_ENDPOINTS, SHIFT_SETTINGS_ENDPOINTS } from "@/lib";
import Axios from "@/utils/axios";

/** `GET /v1/pos/payment-options` — how customers may pay on their own screen. */
export async function getPaymentOptionsRequest(): Promise<IPaymentOptions> {
  const res = await Axios.get<IApiEnvelope<IPaymentOptions>>(PAYMENT_OPTIONS_ENDPOINTS.options);
  return res.data.data;
}

/** `PUT /v1/pos/payment-options` — owner or manager only. */
export async function updatePaymentOptionsRequest(body: IUpdatePaymentOptionsRequest): Promise<IPaymentOptions> {
  const res = await Axios.put<IApiEnvelope<IPaymentOptions>>(PAYMENT_OPTIONS_ENDPOINTS.options, body);
  return res.data.data;
}

/** `GET /v1/pos/shift-settings/{shift}`: what customers may do on their own screen during this shift. */
export async function getShiftSettingsRequest(shiftId: string): Promise<IShiftSettings> {
  const res = await Axios.get<IApiEnvelope<IShiftSettings>>(SHIFT_SETTINGS_ENDPOINTS.one(shiftId));
  return res.data.data;
}

/** `PUT /v1/pos/shift-settings/{shift}`: `null` goes back to the store's setting. */
export async function updateShiftSettingsRequest({ shiftId, selfCheckout }: { shiftId: string; selfCheckout: boolean | null }): Promise<IShiftSettings> {
  const res = await Axios.put<IApiEnvelope<IShiftSettings>>(SHIFT_SETTINGS_ENDPOINTS.one(shiftId), { self_checkout: selfCheckout });
  return res.data.data;
}
