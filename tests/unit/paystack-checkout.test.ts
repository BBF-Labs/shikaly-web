import "@/tests/unit/support/fake-browser-globals";
import { expect, test } from "@playwright/test";
import type { IProviderAuthorizationData } from "@/interface";
import {
  ensurePaystackScript,
  launchPaystackPopup,
  launchProviderCheckout,
} from "@/lib/paystack-checkout";

test.describe("paystack-checkout", () => {
  test.beforeEach(() => {
    (globalThis as unknown as { window: unknown }).window = globalThis;
  });

  test.afterEach(() => {
    delete (globalThis as unknown as { PaystackPop?: unknown }).PaystackPop;
  });

  test("ensurePaystackScript resolves immediately if window.PaystackPop is already defined", async () => {
    (globalThis as unknown as { PaystackPop?: unknown }).PaystackPop = {
      setup: () => ({ openIframe: () => {} }),
    };

    const loaded = await ensurePaystackScript();
    expect(loaded).toBe(true);
  });

  test("launchPaystackPopup returns not_ready when PaystackPop global is missing", async () => {
    delete (globalThis as unknown as { PaystackPop?: unknown }).PaystackPop;

    const result = await launchPaystackPopup({
      email: "test@business.com",
      amountMinor: 25000,
      publicKey: "pk_test_mock_1234567890",
      onSuccess: () => {},
    });

    expect(result).toBe("not_ready");
  });

  test("launchPaystackPopup returns not_ready when public key is missing", async () => {
    (globalThis as unknown as { PaystackPop?: unknown }).PaystackPop = {
      setup: () => ({ openIframe: () => {} }),
    };

    const result = await launchPaystackPopup({
      email: "test@business.com",
      amountMinor: 25000,
      publicKey: "",
      onSuccess: () => {},
    });

    expect(result).toBe("not_ready");
  });

  test("launchPaystackPopup never invents a currency when none is given", async () => {
    let capturedOptions: Record<string, unknown> | null = null;
    (globalThis as unknown as { PaystackPop?: unknown }).PaystackPop = {
      setup: (options: unknown) => {
        capturedOptions = options as Record<string, unknown>;
        return { openIframe: () => {} };
      },
    };

    await launchPaystackPopup({
      email: "owner@company.com",
      amountMinor: 15000,
      publicKey: "pk_test_mock_1234567890",
      onSuccess: () => {},
    });

    expect((capturedOptions as Record<string, unknown> | null)?.currency).toBeUndefined();
  });

  test("launchPaystackPopup configures setup and calls openIframe", async () => {
    let capturedOptions: Record<string, unknown> | null = null;
    let openIframeCalled = false;

    (globalThis as unknown as { PaystackPop?: unknown }).PaystackPop = {
      setup: (options: unknown) => {
        capturedOptions = options as Record<string, unknown>;
        return {
          openIframe: () => {
            openIframeCalled = true;
          },
        };
      },
    };

    let successRef = "";
    let closed = false;

    const result = await launchPaystackPopup({
      email: "owner@company.com",
      amountMinor: 15000,
      currency: "GHS",
      reference: "sub_growth_999",
      publicKey: "pk_test_mock_1234567890",
      onSuccess: (ref) => {
        successRef = ref;
      },
      onClose: () => {
        closed = true;
      },
    });

    expect(result).toBe("popup");
    expect(openIframeCalled).toBe(true);
    expect(capturedOptions).not.toBeNull();
    const options = (capturedOptions ?? {}) as Record<string, unknown>;
    expect(options.key).toBe("pk_test_mock_1234567890");
    expect(options.email).toBe("owner@company.com");
    expect(options.amount).toBe(15000);
    expect(options.currency).toBe("GHS");
    expect(options.ref).toBe("sub_growth_999");
    expect(options.channels).toEqual(["card", "mobile_money"]);

    const callbackFn = options.callback as (res: { reference: string }) => void;
    callbackFn({ reference: "sub_growth_999" });
    expect(successRef).toBe("sub_growth_999");

    const onCloseFn = options.onClose as () => void;
    onCloseFn();
    expect(closed).toBe(true);
  });

  test("launchPaystackPopup catches setup exceptions and returns not_ready", async () => {
    (globalThis as unknown as { PaystackPop?: unknown }).PaystackPop = {
      setup: () => {
        throw new Error("Paystack modal injection failed");
      },
    };

    const result = await launchPaystackPopup({
      email: "error@test.com",
      amountMinor: 5000,
      publicKey: "pk_test_mock_1234567890",
      onSuccess: () => {},
    });

    expect(result).toBe("not_ready");
  });

  test("launchProviderCheckout opens popup for Paystack provider when ready", () => {
    let openIframeCalled = false;
    (globalThis as unknown as { PaystackPop?: unknown }).PaystackPop = {
      setup: () => ({
        openIframe: () => {
          openIframeCalled = true;
        },
      }),
    };

    const session: IProviderAuthorizationData = {
      provider: "paystack",
      reference: "tx_123",
      amount_minor: 12000,
      email: "pay@store.com",
      currency: "GHS",
    };

    const result = launchProviderCheckout(
      session,
      {
        onSuccess: () => {},
        onClose: () => {},
      },
      "pk_test_mock_1234567890",
    );

    expect(result).toBe("popup");
    expect(openIframeCalled).toBe(true);
  });

  test("launchProviderCheckout falls back to redirect if PaystackPop is missing", () => {
    delete (globalThis as unknown as { PaystackPop?: unknown }).PaystackPop;

    const originalLocation = (globalThis as unknown as { location?: unknown }).location;
    (globalThis as unknown as { location: unknown }).location = { href: "" };

    const session: IProviderAuthorizationData = {
      provider: "paystack",
      authorization_url: "https://checkout.paystack.com/auth-12345",
      reference: "tx_123",
      amount_minor: 12000,
    };

    const result = launchProviderCheckout(session, {
      onSuccess: () => {},
      onClose: () => {},
    });

    expect(result).toBe("redirect");
    expect((globalThis as unknown as { location: { href: string } }).location.href).toBe(
      "https://checkout.paystack.com/auth-12345",
    );

    if (originalLocation !== undefined) {
      (globalThis as unknown as { location: unknown }).location = originalLocation;
    } else {
      delete (globalThis as unknown as { location?: unknown }).location;
    }
  });

  test("launchProviderCheckout redirects for other providers with redirect_url", () => {
    const originalLocation = (globalThis as unknown as { location?: unknown }).location;
    (globalThis as unknown as { location: unknown }).location = { href: "" };

    const session: IProviderAuthorizationData = {
      provider: "hubtel",
      redirect_url: "https://hubtel.com/checkout/order-789",
    };

    const result = launchProviderCheckout(session, {
      onSuccess: () => {},
      onClose: () => {},
    });

    expect(result).toBe("redirect");
    expect((globalThis as unknown as { location: { href: string } }).location.href).toBe(
      "https://hubtel.com/checkout/order-789",
    );

    if (originalLocation !== undefined) {
      (globalThis as unknown as { location: unknown }).location = originalLocation;
    } else {
      delete (globalThis as unknown as { location?: unknown }).location;
    }
  });

  test("launchProviderCheckout returns unsupported if provider has no valid checkout path", () => {
    const session: IProviderAuthorizationData = {
      provider: "unknown_gateway",
    };

    const result = launchProviderCheckout(session, {
      onSuccess: () => {},
      onClose: () => {},
    });

    expect(result).toBe("unsupported");
  });
});
