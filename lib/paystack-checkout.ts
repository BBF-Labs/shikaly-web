import type { IProviderAuthorizationData } from "@/interface";
import CONFIG from "@/utils/config";

/** Paystack Inline.js's classic global — https://paystack.com/docs/payments/accept-payments/#popup. */
interface PaystackPopupResponse {
  reference: string;
}

interface PaystackPopupHandler {
  openIframe: () => void;
}

interface PaystackPopupSetupOptions {
  key: string;
  email: string;
  amount: number;
  currency?: string;
  ref: string;
  access_code?: string;
  channels?: string[];
  callback: (response: PaystackPopupResponse) => void;
  onClose: () => void;
}

declare global {
  interface Window {
    PaystackPop?: { setup: (options: PaystackPopupSetupOptions) => PaystackPopupHandler };
  }
}

export type CheckoutLaunch = "popup" | "redirect" | "not_ready" | "unsupported";

/**
 * Hands an authorised public payment intent to its provider's checkout: Paystack as an in-page
 * Popup (public key only — the secret key never leaves shikaly-backend), or a full redirect for a
 * provider that returns `redirect_url` instead (e.g. the simulated adapter in dev/test).
 * Confirmation is still webhook-driven server-side, so `onSuccess` only means "go and poll".
 */
export function launchProviderCheckout(
  session: IProviderAuthorizationData,
  handlers: { onSuccess: () => void; onClose: () => void },
): CheckoutLaunch {
  const provider = typeof session.provider === "string" ? session.provider.toLowerCase() : "";

  if (provider === "paystack") {
    const key = CONFIG.PAYSTACK_PUBLIC_KEY;
    const authUrl = (session.authorization_url || session.redirect_url) as string | undefined;

    if (!window.PaystackPop || !key) {
      console.warn(
        "[paystack-checkout] PaystackPop global or NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY missing.",
        { hasPaystackPop: !!window?.PaystackPop, hasKey: !!key },
      );

      // Fallback: If backend provided a direct authorization URL, redirect to Paystack checkout
      if (authUrl) {
        window.location.href = authUrl;
        return "redirect";
      }

      return "not_ready";
    }

    try {
      const ref = (session.reference || session.ref || session.transaction_reference || "") as string;
      const amount =
        typeof session.amount_minor === "number"
          ? session.amount_minor
          : typeof session.amount === "number"
            ? Math.round(session.amount * 100)
            : 0;

      const setupOptions: PaystackPopupSetupOptions = {
        key,
        email: (session.email as string) || "",
        amount,
        currency: (session.currency as string) || "GHS",
        ref,
        channels: session.channels as string[] | undefined,
        callback: handlers.onSuccess,
        onClose: handlers.onClose,
      };

      if (session.access_code && typeof session.access_code === "string") {
        setupOptions.access_code = session.access_code;
      }

      window.PaystackPop.setup(setupOptions).openIframe();
      return "popup";
    } catch (err) {
      console.error("[paystack-checkout] PaystackPop setup error:", err);
      if (authUrl) {
        window.location.href = authUrl;
        return "redirect";
      }
      return "not_ready";
    }
  }

  const redirectUrl = (session.redirect_url || session.authorization_url) as string | undefined;
  if (redirectUrl) {
    window.location.href = redirectUrl;
    return "redirect";
  }

  return "unsupported";
}
