import { getSafeRedirectUrl } from "./auth-redirect";
import { ROUTES } from "./constants";

export const PAYMENT_CALLBACK_ROUTE = "/payment/callback";
export const PAYMENT_CALLBACK_REDIRECT_SECONDS = 60;
export const DEFAULT_PAYMENT_DESTINATION = `${ROUTES.SETTINGS}#plans`;

export function paymentDestinationLabel(path: string): string {
  const pathname = path.split(/[?#]/)[0] ?? "";
  if (pathname === ROUTES.SETTINGS) return "Billing";
  if (pathname.startsWith("/pos")) return "the till";
  if (pathname === ROUTES.DASHBOARD) return "your dashboard";
  if (pathname.startsWith("/pay")) return "the payment page";
  if (pathname === "/") return "the home page";
  return "where you were";
}

export function resolvePaymentDestination(
  target?: string | null,
  fallback: string = DEFAULT_PAYMENT_DESTINATION,
): string {
  return getSafeRedirectUrl(target) ?? fallback;
}

export function buildPaymentCallbackUrl(params: {
  invoiceId?: string | null;
  reference?: string | null;
  redirect?: string | null;
}): string {
  const query = new URLSearchParams();
  if (params.invoiceId) query.set("invoice", params.invoiceId);
  if (params.reference) query.set("reference", params.reference);
  if (params.redirect) query.set("redirect", params.redirect);
  const suffix = query.toString();
  return suffix
    ? `${PAYMENT_CALLBACK_ROUTE}?${suffix}`
    : PAYMENT_CALLBACK_ROUTE;
}
