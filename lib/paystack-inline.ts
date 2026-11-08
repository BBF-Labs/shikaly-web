interface PaystackInlineCallbacks {
  onSuccess: (transaction: { reference?: string }) => void;
  onCancel: () => void;
  onError: (error: unknown) => void;
}

interface PaystackInlineInstance {
  resumeTransaction: (accessCode: string, callbacks: PaystackInlineCallbacks) => void;
}

declare global {
  interface Window {
    PaystackPop?: new () => PaystackInlineInstance;
  }
}

const INLINE_SCRIPT_URL = "https://js.paystack.co/v2/inline.js";
const CHECKOUT_HOST = "checkout.paystack.com";

export function getPaystackAccessCode(authorizationUrl: string | null): string | null {
  if (!authorizationUrl) return null;
  try {
    const url = new URL(authorizationUrl);
    if (url.hostname !== CHECKOUT_HOST) return null;
    const code = url.pathname.split("/").filter(Boolean).pop();
    return code && !code.startsWith("simulated-") ? code : null;
  } catch {
    return null;
  }
}

function loadInlineScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.PaystackPop?.prototype?.resumeTransaction) return Promise.resolve(true);

  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${INLINE_SCRIPT_URL}"]`);
    const script = existing ?? document.createElement("script");
    script.addEventListener("load", () => resolve(!!window.PaystackPop?.prototype?.resumeTransaction));
    script.addEventListener("error", () => resolve(false));
    if (!existing) {
      script.src = INLINE_SCRIPT_URL;
      script.async = true;
      document.head.appendChild(script);
    }
  });
}

export async function openPaystackInline(
  authorizationUrl: string | null,
  handlers: { onSuccess: (reference: string | null) => void; onClose: () => void },
): Promise<boolean> {
  return openPaystackAccessCode(getPaystackAccessCode(authorizationUrl), handlers);
}

export async function openPaystackAccessCode(
  accessCode: string | null | undefined,
  handlers: { onSuccess: (reference: string | null) => void; onClose: () => void },
): Promise<boolean> {
  if (!accessCode || !(await loadInlineScript()) || !window.PaystackPop) return false;

  try {
    new window.PaystackPop().resumeTransaction(accessCode, {
      onSuccess: (transaction) => handlers.onSuccess(transaction?.reference ?? null),
      onCancel: handlers.onClose,
      onError: handlers.onClose,
    });
    return true;
  } catch {
    return false;
  }
}
