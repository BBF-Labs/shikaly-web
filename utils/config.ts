/**
 * Single entry point for the app's environment variables.
 */

function warnIfMissing(name: string, value: string | undefined): void {
  if (!value && process.env.NODE_ENV !== "test") {
    console.warn(`[config] Missing environment variable: ${name}`);
  }
}

const NEXT_PUBLIC_API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;
warnIfMissing("NEXT_PUBLIC_API_BASE_URL", NEXT_PUBLIC_API_BASE_URL);

const NEXT_PUBLIC_SITE_URL = process.env.NEXT_PUBLIC_SITE_URL;
warnIfMissing("NEXT_PUBLIC_SITE_URL", NEXT_PUBLIC_SITE_URL);

const NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY =
  process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY;
warnIfMissing(
  "NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY",
  NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY,
);

export const CONFIG = {
  /** Base URL */
  API_BASE_URL: NEXT_PUBLIC_API_BASE_URL ?? "",

  /** This app's own public origin — for robots.ts/sitemap.ts, never the API. */
  SITE_URL: NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",

  /** Paystack Popup (Inline.js) on /pay — public key only, never the secret key. */
  PAYSTACK_PUBLIC_KEY: NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY ?? "",

  IS_PROD: !process.env.NODE_ENV || process.env.NODE_ENV === "production",
} as const;

export default CONFIG;
