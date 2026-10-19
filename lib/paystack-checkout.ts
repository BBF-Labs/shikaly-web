import { currencyExponent, majorToMinor } from "@/lib/money";
import type { IProviderAuthorizationData } from "@/interface";
import CONFIG from "@/utils/config";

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

export interface IPaystackCheckoutParams {
  email: string;
  amountMinor: number;
  currency?: string;
  reference?: string;
  planCode?: string;
  publicKey?: string;
  channels?: string[];
  metadata?: Record<string, unknown>;
  onSuccess: (reference: string) => void | Promise<void>;
  onClose?: () => void;
}

function getPaystackPublicKey(override?: string): string {
  return override || CONFIG.PAYSTACK_PUBLIC_KEY || "";
}

export function ensurePaystackScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.PaystackPop) return Promise.resolve(true);
  if (typeof document === "undefined") return Promise.resolve(false);

  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>('script[src*="paystack.co"]');
    if (existing) {
      if (window.PaystackPop) {
        resolve(true);
        return;
      }
      existing.addEventListener("load", () => resolve(!!window.PaystackPop));
      existing.addEventListener("error", () => resolve(false));
      return;
    }

    const script = document.createElement("script");
    script.src = "https://js.paystack.co/v1/inline.js";
    script.async = true;
    script.onload = () => resolve(!!window.PaystackPop);
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });
}

export async function launchPaystackPopup(
  params: IPaystackCheckoutParams,
): Promise<CheckoutLaunch> {
  await ensurePaystackScript();
  const key = getPaystackPublicKey(params.publicKey);

  if (!window.PaystackPop || !key) {
    console.warn(
      "[paystack-checkout] PaystackPop global or NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY missing.",
      { hasPaystackPop: typeof window !== "undefined" && !!window?.PaystackPop, hasKey: !!key },
    );
    return "not_ready";
  }

  try {
    const ref = params.reference || `sub_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    const setupOptions: PaystackPopupSetupOptions = {
      key,
      email: params.email,
      amount: params.amountMinor,
      currency: params.currency,
      ref,
      channels: params.channels || ["card", "mobile_money"],
      callback: (response: PaystackPopupResponse) => {
        params.onSuccess(response?.reference || ref);
      },
      onClose: () => {
        params.onClose?.();
      },
    };

    window.PaystackPop.setup(setupOptions).openIframe();
    return "popup";
  } catch (err) {
    console.error("[paystack-checkout] PaystackPop setup error:", err);
    return "not_ready";
  }
}

export function launchProviderCheckout(
  session: IProviderAuthorizationData,
  handlers: { onSuccess: () => void; onClose: () => void },
  publicKeyOverride?: string,
): CheckoutLaunch {
  const provider = typeof session.provider === "string" ? session.provider.toLowerCase() : "";

  if (provider === "paystack") {
    const key = getPaystackPublicKey(publicKeyOverride);
    const authUrl = (session.authorization_url || session.redirect_url) as string | undefined;

    if (!window.PaystackPop || !key) {
      console.warn(
        "[paystack-checkout] PaystackPop global or NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY missing.",
        { hasPaystackPop: !!window?.PaystackPop, hasKey: !!key },
      );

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
            ? majorToMinor(session.amount, currencyExponent(session.currency as string | undefined))
            : 0;

      const setupOptions: PaystackPopupSetupOptions = {
        key,
        email: (session.email as string) || "",
        amount,
        currency: (session.currency as string | undefined) || undefined,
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
