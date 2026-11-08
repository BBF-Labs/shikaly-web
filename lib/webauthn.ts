export { browserSupportsWebAuthn } from "@simplewebauthn/browser";
import {
  browserSupportsWebAuthn,
  startAuthentication,
  startRegistration,
  type PublicKeyCredentialCreationOptionsJSON,
  type PublicKeyCredentialRequestOptionsJSON,
} from "@simplewebauthn/browser";

import type { IPasskeyAssertion, IPasskeyCredential } from "@/interface";

/**
 * Passkeys in the browser, over `@simplewebauthn/browser`. The backend hands out WebAuthn options as
 * JSON and verifies what the browser signs:
 *
 * - **Registration** (`/profile`): `POST /v1/me/passkeys/options` → `registerPasskey` runs
 *   `navigator.credentials.create()` → `POST /v1/me/passkeys` validates the `{ id, rawId, type,
 *   response }` credential.
 * - **Sign-in verification** (`/verify`, after the password): `POST /v1/auth/mfa/passkey-options`
 *   (with the `mfa_ticket`) → `authenticateWithPasskey` runs `navigator.credentials.get()` →
 *   `POST /v1/auth/mfa/challenge` with `factor: "passkey"` and the assertion as `credential`.
 *
 * Both map a failed ceremony to a friendly `PasskeyError` (sign-in has its own wording). (Not the backend package's own
 * `@laravel/passkeys` client: it hardcodes session-cookie routes this app doesn't use.)
 */

/** Why a passkey ceremony failed, in words a person can act on. */
export type TPasskeyErrorReason =
  | "cancelled"
  | "unsupported"
  | "already-registered"
  | "domain-mismatch"
  | "failed";

/** Which ceremony failed: adding a passkey (`/profile`) or signing in with one (`/verify`). */
export type TPasskeyCeremony = "register" | "authenticate";

export const PASSKEY_ERROR_MESSAGES: Record<TPasskeyErrorReason, string> = {
  cancelled: "Passkey setup was cancelled or timed out. Try again when you're ready.",
  unsupported: "This browser or device doesn't support passkeys. Try another browser or device.",
  "already-registered": "This device already has a passkey for your account.",
  "domain-mismatch":
    "Security domain mismatch: this passkey is scoped to a different domain than this website. Check PASSKEYS_RP_ID on the server.",
  failed: "Couldn't create the passkey. Try again.",
};

/** Where signing in reads differently: a cancel there can also mean no passkey on this device. */
export const PASSKEY_SIGN_IN_ERROR_MESSAGES: Record<TPasskeyErrorReason, string> = {
  ...PASSKEY_ERROR_MESSAGES,
  cancelled:
    "The passkey prompt was cancelled or timed out, or this device has no passkey for your account.",
  "domain-mismatch":
    "Security domain mismatch: this passkey is scoped to a different domain than this website.",
  failed: "Couldn't verify your passkey. Try again or use another method.",
};

/** A failed passkey ceremony, carrying a friendly `message` and the `reason` behind it. */
export class PasskeyError extends Error {
  readonly reason: TPasskeyErrorReason;

  constructor(
    reason: TPasskeyErrorReason,
    options?: { cause?: unknown; ceremony?: TPasskeyCeremony },
  ) {
    const messages =
      options?.ceremony === "authenticate" ? PASSKEY_SIGN_IN_ERROR_MESSAGES : PASSKEY_ERROR_MESSAGES;
    super(messages[reason], { cause: options?.cause });
    this.name = "PasskeyError";
    this.reason = reason;
  }
}

/**
 * Resolves a safe relying party ID (RP ID) compliant with W3C WebAuthn §5.1.4.
 *
 * Browsers strictly enforce that the RP ID must equal or be a registrable domain suffix of the caller
 * origin's effective domain:
 * - On `localhost` or `127.0.0.1`, browsers strictly reject non-matching domain strings (e.g. `api.shikaly.app`).
 * - For subdomains of `bflabs.tech` (e.g. `app.bflabs.tech` or `shikaly.bflabs.tech`), the RP ID can be `bflabs.tech`.
 * - For subdomains of `shikaly.app` (e.g. `app.shikaly.app` or `business.shikaly.app`), the RP ID can be `shikaly.app`.
 */
export function resolveSafeRpId(serverRpId?: string): string | undefined {
  if (typeof window === "undefined" || !window.location || !serverRpId) return serverRpId;
  const hostname = window.location.hostname;

  if (hostname === "localhost" || hostname === "127.0.0.1") {
    return hostname;
  }

  if (hostname === "bflabs.tech" || hostname.endsWith(".bflabs.tech")) {
    return "bflabs.tech";
  }

  if (hostname === "shikaly.app" || hostname.endsWith(".shikaly.app")) {
    return "shikaly.app";
  }

  if (serverRpId.startsWith("api.") && hostname.endsWith(serverRpId.slice(4))) {
    return serverRpId.slice(4);
  }

  return serverRpId;
}

/**
 * Sorts whatever the WebAuthn ceremony threw into a `TPasskeyErrorReason`. `startRegistration` rethrows
 * the browser's `DOMException`s (`NotAllowedError` for a cancelled or timed-out prompt) or wraps them in
 * a `WebAuthnError` with a `code`; a missing API is a plain `Error`.
 */
export function passkeyErrorReason(error: unknown): TPasskeyErrorReason {
  if (error instanceof PasskeyError) return error.reason;
  if (!error || typeof error !== "object") return "failed";
  const { name, code, message } = error as { name?: unknown; code?: unknown; message?: unknown };
  if (code === "ERROR_AUTHENTICATOR_PREVIOUSLY_REGISTERED" || name === "InvalidStateError") {
    return "already-registered";
  }
  if (name === "NotAllowedError" || name === "AbortError" || code === "ERROR_CEREMONY_ABORTED") {
    return "cancelled";
  }
  if (
    name === "SecurityError" ||
    code === "ERROR_INVALID_RP_ID" ||
    code === "ERROR_INVALID_DOMAIN"
  ) {
    return "domain-mismatch";
  }
  if (
    name === "NotSupportedError" ||
    (typeof message === "string" && /not supported/i.test(message))
  ) {
    return "unsupported";
  }
  return "failed";
}

/** Unwraps options sent as `{ publicKey: {...} }` (the shape `navigator.credentials.*` takes). */
function unwrapPublicKey<T>(options: unknown): T {
  if (options && typeof options === "object" && "publicKey" in options) {
    return (options as { publicKey: T }).publicKey;
  }
  return options as T;
}

/**
 * The creation options inside `POST /v1/me/passkeys/options`' `data`. Some WebAuthn servers wrap them
 * as `{ publicKey: {...} }` (the shape `navigator.credentials.create()` takes); accept either.
 */
export function toCreationOptionsJSON(options: unknown): PublicKeyCredentialCreationOptionsJSON {
  const unwrapped = unwrapPublicKey<PublicKeyCredentialCreationOptionsJSON>(options);
  if (!unwrapped || typeof unwrapped !== "object") return unwrapped;

  const currentRp = unwrapped.rp;
  if (currentRp && typeof currentRp === "object" && typeof currentRp.id === "string") {
    const safeId = resolveSafeRpId(currentRp.id);
    if (safeId && safeId !== currentRp.id) {
      return {
        ...unwrapped,
        rp: {
          ...currentRp,
          id: safeId,
        },
      };
    }
  }

  return unwrapped;
}

/** The request (assertion) options inside `POST /v1/auth/mfa/passkey-options`' `data`; same leniency. */
export function toRequestOptionsJSON(options: unknown): PublicKeyCredentialRequestOptionsJSON {
  const unwrapped = unwrapPublicKey<PublicKeyCredentialRequestOptionsJSON>(options);
  if (!unwrapped || typeof unwrapped !== "object") return unwrapped;

  const currentRpId = (unwrapped as { rpId?: string }).rpId;
  if (typeof currentRpId === "string") {
    const safeId = resolveSafeRpId(currentRpId);
    if (safeId && safeId !== currentRpId) {
      return {
        ...unwrapped,
        rpId: safeId,
      };
    }
  }

  return unwrapped;
}

/**
 * Runs the browser's passkey prompt with the backend's creation options and returns the credential to
 * send to `POST /v1/me/passkeys`. Throws a `PasskeyError` (friendly `message`) on any failure.
 */
export async function registerPasskey(optionsJSON: unknown): Promise<IPasskeyCredential> {
  if (!browserSupportsWebAuthn()) throw new PasskeyError("unsupported");
  try {
    const credential = await startRegistration({ optionsJSON: toCreationOptionsJSON(optionsJSON) });
    return {
      id: credential.id,
      rawId: credential.rawId,
      type: credential.type,
      response: credential.response as unknown as Record<string, unknown>,
      authenticatorAttachment: credential.authenticatorAttachment,
      clientExtensionResults: credential.clientExtensionResults as Record<string, unknown>,
    };
  } catch (error) {
    console.error("[WebAuthn passkey registration failed]:", error);
    throw new PasskeyError(passkeyErrorReason(error), { cause: error });
  }
}

/**
 * Runs the browser's passkey prompt to sign the backend's sign-in challenge and returns the assertion
 * to send as `credential` with `factor: "passkey"`. Throws a `PasskeyError` (friendly `message`) on any
 * failure — including no passkey for this site on the device, which browsers report as
 * `NotAllowedError`, the same as a cancel.
 */
export async function authenticateWithPasskey(optionsJSON: unknown): Promise<IPasskeyAssertion> {
  if (!browserSupportsWebAuthn()) throw new PasskeyError("unsupported", { ceremony: "authenticate" });
  try {
    const assertion = await startAuthentication({ optionsJSON: toRequestOptionsJSON(optionsJSON) });
    return {
      id: assertion.id,
      rawId: assertion.rawId,
      type: assertion.type,
      response: assertion.response as unknown as Record<string, unknown>,
      authenticatorAttachment: assertion.authenticatorAttachment,
      clientExtensionResults: assertion.clientExtensionResults as Record<string, unknown>,
    };
  } catch (error) {
    console.error("[WebAuthn passkey authentication failed]:", error);
    throw new PasskeyError(passkeyErrorReason(error), { cause: error, ceremony: "authenticate" });
  }
}
