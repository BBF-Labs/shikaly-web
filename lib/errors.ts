type AxiosLikeError = {
  response?: {
    status?: number;
    data?: {
      message?: string;
      recovery_hint?: string | null;
      retryable?: boolean;
    };
  };
};

export type AuthErrorCategory =
  | "networkError"
  | "locked"
  | "serverError"
  | "invalid";

export interface AuthErrorClassification {
  category: AuthErrorCategory;
  backendMessage?: string;
  recoveryHint?: string;
  /** Client-generated support-correlation code — only set for the two categories whose copy shows one. */
  incidentReference?: string;
}

/**
 * Reads an axios error the same way for every auth screen — pulling
 * `httpStatus`/`backendMessage`/`recoveryHint` off it and sorting it into
 */
function classifyAuthError(error: unknown): AuthErrorClassification {
  const axiosError = error as AxiosLikeError | undefined;

  const httpStatus = axiosError?.response?.status;
  const backendMessage = userSafeMessage(axiosError?.response?.data?.message);
  const recoveryHint = userSafeMessage(axiosError?.response?.data?.recovery_hint);

  // No response reached the client at all — network error, timeout, CORS.
  if (!axiosError?.response) {
    return {
      category: "networkError",
      incidentReference: generateIncidentReference(),
    };
  }

  if (httpStatus === 423 || httpStatus === 429) {
    return { category: "locked", backendMessage, recoveryHint };
  }

  if (httpStatus !== undefined && httpStatus >= 500) {
    return {
      category: "serverError",
      backendMessage,
      incidentReference: generateIncidentReference(),
    };
  }

  return { category: "invalid", backendMessage, recoveryHint };
}

const TECHNICAL_MESSAGE =
  /SQLSTATE|Exception|Stack trace|Illuminate|vendor\/|\.php|\\[A-Z]\w+\\|<\/?\w+>|^\s*[{[]|HTTP \d{3}|ECONN|ETIMEDOUT|\bundefined\b|Validation failed|Server Error|Request failed with status code|unsupported acknowledgement/i;

/** True for server text a shopkeeper shouldn't see: stack traces, SQL, class names, status lines, JSON. */
export function isTechnicalMessage(message: string | null | undefined): boolean {
  if (!message) return false;
  return message.length > 220 || TECHNICAL_MESSAGE.test(message);
}

/** The message if it reads as plain language, otherwise undefined so the caller falls back to its own copy. */
export function userSafeMessage(message: string | null | undefined): string | undefined {
  return message && !isTechnicalMessage(message) ? message : undefined;
}

/**
 * Reads the shared error envelope's `retryable` flag (api-1.yaml: "Errors
 * share one envelope: `code`, `message`, `field_errors`, `correlation_id`,
 * `retryable` and a safe `recovery_hint`") — defaults to `true` when the
 * field is absent (a plain network error or a response that predates this
 * envelope), so something like a resend button only ever gets disabled on
 * an explicit "trying again won't help" signal from the server, never on a
 * guess.
 */
export function isRetryableError(error: unknown): boolean {
  const axiosError = error as AxiosLikeError | undefined;
  return axiosError?.response?.data?.retryable !== false;
}

/**
 * One sentence describing why a non-auth request failed, for a form's inline
 * error — distinct copy for "never reached the server", "server fell over",
 * and "server rejected the input", since a person acts differently on each.
 * Prefers the backend's own message when it sent one.
 */
export function describeRequestError(error: unknown): string {
  const axiosError = error as AxiosLikeError | undefined;
  const status = axiosError?.response?.status;
  const data = axiosError?.response?.data;

  if (!axiosError?.response) {
    return "We couldn't reach the server. Check your connection and try again.";
  }
  if (status !== undefined && status >= 500) {
    return (
      userSafeMessage(data?.message) ??
      "The server hit a problem. Try again in a minute; if it keeps happening, contact support."
    );
  }
  if (status === 403) {
    return userSafeMessage(data?.message) ?? "You don't have permission to do this.";
  }
  if (status === 404) {
    return userSafeMessage(data?.message) ?? "We couldn't find that. It may have been removed.";
  }
  if (status === 409) {
    return userSafeMessage(data?.message) ?? "Someone else changed this at the same time. Refresh and try again.";
  }
  if (status === 429) {
    return "Too many attempts. Wait a moment and try again.";
  }
  return (
    userSafeMessage(data?.recovery_hint ?? undefined) ??
    userSafeMessage(data?.message) ??
    "We couldn't save that. Check the details and try again."
  );
}

/** Client-generated support-correlation code — not a backend error id. */
function generateIncidentReference(): string {
  return `INC-${Date.now().toString(36).toUpperCase().slice(-4)}`;
}

export interface LoginErrorDetail {
  status: "invalid" | "locked" | "serviceUnavailable";
  title: string;
  messages: string[];
}

/**
 * Maps a failed login request to one of the sign-in card's error states.
 */
export function mapLoginError(error: unknown): LoginErrorDetail {
  const classification = classifyAuthError(error);

  switch (classification.category) {
    case "networkError":
      return {
        status: "serviceUnavailable",
        title: "Sign-in temporarily unavailable",
        messages: [
          "The authentication service is not responding. Try again in a few minutes.",
          `Reference ${classification.incidentReference}`,
        ],
      };

    case "locked":
      return {
        status: "locked",
        title: "Account locked",
        messages: [
          classification.recoveryHint ??
            classification.backendMessage ??
            "Too many failed attempts. The account unlocks in 15 minutes, or your administrator can unlock it now.",
        ],
      };

    case "serverError":
      return {
        status: "serviceUnavailable",
        title: "Sign-in temporarily unavailable",
        messages: [
          classification.backendMessage ??
            "The authentication service is not responding. Try again in a few minutes.",
          `Reference ${classification.incidentReference}`,
        ],
      };

    case "invalid":
    default:
      return {
        status: "invalid",
        title: "We could not sign you in",
        messages: [
          classification.recoveryHint ??
            classification.backendMessage ??
            "Email or password is incorrect.",
        ],
      };
  }
}

export interface MfaErrorDetail {
  status: "invalid" | "locked" | "serviceUnavailable";
  title: string;
  messages: string[];
}

/**
 * Maps a failed MFA challenge request to one of the verify card's error
 */
export function mapMfaError(error: unknown): MfaErrorDetail {
  const classification = classifyAuthError(error);

  switch (classification.category) {
    case "networkError":
      return {
        status: "serviceUnavailable",
        title: "Verification temporarily unavailable",
        messages: [
          "The authentication service is not responding. Try again in a few minutes.",
          `Reference ${classification.incidentReference}`,
        ],
      };

    case "locked":
      return {
        status: "locked",
        title: "Too many incorrect codes",
        messages: [
          classification.recoveryHint ??
            classification.backendMessage ??
            "For your security, verification is paused for 15 minutes. Use a recovery code or contact support.",
        ],
      };

    case "serverError":
      return {
        status: "serviceUnavailable",
        title: "Verification temporarily unavailable",
        messages: [
          classification.backendMessage ??
            "The authentication service is not responding. Try again in a few minutes.",
          `Reference ${classification.incidentReference}`,
        ],
      };

    case "invalid":
    default:
      return {
        status: "invalid",
        title: "We couldn't verify that code",
        messages: [
          classification.recoveryHint ??
            classification.backendMessage ??
            "Invalid or expired code. Please try again.",
        ],
      };
  }
}

export interface ResetPasswordErrorDetail {
  status: "invalid" | "locked" | "serviceUnavailable";
  title: string;
  messages: string[];
}

/**
 * Maps a failed password-reset request to one of the reset card's error
 * states — the same `classifyAuthError` categorization mapLoginError/
 * mapMfaError use, so a rate-limited reset (429), a backend 5xx, and an
 * actually-wrong OTP each get their own distinct, actionable copy instead of
 * one generic banner.
 */
export function mapResetPasswordError(
  error: unknown,
): ResetPasswordErrorDetail {
  const classification = classifyAuthError(error);

  switch (classification.category) {
    case "networkError":
      return {
        status: "serviceUnavailable",
        title: "Password reset temporarily unavailable",
        messages: [
          "The authentication service is not responding. Try again in a few minutes.",
          `Reference ${classification.incidentReference}`,
        ],
      };

    case "locked":
      return {
        status: "locked",
        title: "Too many attempts",
        messages: [
          classification.recoveryHint ??
            classification.backendMessage ??
            "Too many incorrect codes. Try again in 15 minutes, or request a new code.",
        ],
      };

    case "serverError":
      return {
        status: "serviceUnavailable",
        title: "Password reset temporarily unavailable",
        messages: [
          classification.backendMessage ??
            "The authentication service is not responding. Try again in a few minutes.",
          `Reference ${classification.incidentReference}`,
        ],
      };

    case "invalid":
    default: {
      // A rejected `otp`/`password`/`password_confirmation` already gets its
      // own inline field error (see getFieldErrors in the page) — this
      // banner only needs to cover the identifier/ticket itself being
      // rejected, which has no field of its own to attach to. Whichever one
      // the request actually carried — `page.tsx` sends `reset_ticket` once
      // one exists, falling back to `identifier` only before the first
      // `forgot` call succeeds — is the one a 422 would key its field error
      // under.
      const fieldErrors = getFieldErrors(error);
      const rejectionMessage =
        fieldErrors?.reset_ticket?.[0] ?? fieldErrors?.identifier?.[0];
      return {
        status: "invalid",
        title: "We couldn't verify that code",
        messages: [
          rejectionMessage ??
            classification.backendMessage ??
            "Couldn't reset your password. Try again.",
        ],
      };
    }
  }
}

export function getErrorMessage(error: unknown, fallback: string): string {
  if (
    error &&
    typeof error === "object" &&
    "response" in error &&
    error.response &&
    typeof error.response === "object" &&
    "data" in error.response
  ) {
    const data = (error.response as { data?: { message?: string } }).data;
    const message = userSafeMessage(data?.message);
    if (message) return message;
  }
  return fallback;
}

/**
 * Extracts the backend's per-field validation errors (a 422 response's
 * `field_errors: { [field]: string[] }` — the shared envelope's own key,
 * `ErrorResponse::json()` on the backend), so a form can surface exactly
 * what the backend rejected on each field instead of only a generic toast.
 */
export function getFieldErrors(
  error: unknown,
): Record<string, string[]> | undefined {
  if (
    error &&
    typeof error === "object" &&
    "response" in error &&
    error.response &&
    typeof error.response === "object" &&
    "data" in error.response
  ) {
    const data = (
      error.response as { data?: { field_errors?: Record<string, string[]> } }
    ).data;
    return data?.field_errors;
  }
  return undefined;
}

/** The HTTP status of a failed request, or `undefined` when no response came back (network error, timeout, CORS). */
export function getErrorStatus(error: unknown): number | undefined {
  return (error as AxiosLikeError | undefined)?.response?.status;
}

/** True when the backend refused the request as forbidden (HTTP 403) — the caller is signed in but not allowed. */
export function isForbiddenError(error: unknown): boolean {
  return (error as AxiosLikeError | undefined)?.response?.status === 403;
}

/** True when the backend says the record doesn't exist (HTTP 404) — or, for a tenant-scoped read, isn't visible to the caller. */
export function isNotFoundError(error: unknown): boolean {
  return (error as AxiosLikeError | undefined)?.response?.status === 404;
}

/**
 * The shared error envelope's machine-readable `code` (e.g. `CURRENT_PASSWORD_INVALID`,
 * `MFA_FACTOR_REQUIRED`), or `undefined` when no response came back or it carried none.
 */
export function getErrorCode(error: unknown): string | undefined {
  const code = (error as { response?: { data?: { code?: unknown } } } | undefined)?.response?.data
    ?.code;
  return typeof code === "string" && code !== "" ? code : undefined;
}
