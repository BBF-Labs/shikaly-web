import type { IPosCheckoutRequest } from "@/interface";

import { normalizePaymentMethod } from "./pos-cart";

export function toCheckoutPayload(body: IPosCheckoutRequest, operationId: string) {
  return {
    ...body,
    operation_id: operationId,
    items:
      body.items ??
      body.lines?.map((line) => ({
        variant_id: line.variant_id,
        quantity: line.quantity,
        unit_price_minor: line.unit_price_minor,
        discount_minor: line.discount_minor,
        tax_rate_bp: 0,
        batch_id: null,
      })),
    discount_minor: body.discount_minor ?? body.cart_discount_minor ?? 0,
    payments: body.payments?.map((payment) => ({
      method: normalizePaymentMethod(payment.method),
      amount_minor:
        payment.method === "cash" && payment.tendered_minor && payment.tendered_minor > payment.amount_minor
          ? payment.tendered_minor
          : payment.amount_minor,
      reference: payment.reference ?? null,
      ...(payment.wallet_number ? { wallet_number: payment.wallet_number } : {}),
      ...(payment.network ? { network: payment.network } : {}),
      ...(payment.email ? { email: payment.email } : {}),
    })),
  };
}
