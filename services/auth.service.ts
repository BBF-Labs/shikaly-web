import type {
  IApiEnvelope,
  IAuthTokens,
  ICashierPinLoginRequest,
  IPinLoginStaff,
  IPinLoginStaffParams,
  IForgotPasswordRequest,
  ILoginRequest,
  IMfaChallengeRequest,
  IPasskeyItem,
  IPasskeyLoginRequest,
  IPasskeyOptionsResponse,
  IPasskeyRegisterRequest,
  IRegisterRequest,
  IRegisterResult,
  IResetPasswordRequest,
  IVerificationConfirmRequest,
  IVerificationSendRequest,
  TLoginResult,
} from "@/interface";
import { AUTH_ENDPOINTS, IDENTITY_ENDPOINTS, unwrapArray } from "@/lib";
import Axios from "@/utils/axios";

/** `POST /v1/auth/login` — tokens, or an MFA ticket when a second step is needed. */
export async function loginRequest(body: ILoginRequest): Promise<TLoginResult> {
  const res = await Axios.post<IApiEnvelope<TLoginResult>>(AUTH_ENDPOINTS.login, body);
  return res.data.data;
}

/** `GET /v1/auth/pin-login/staff` — the active staff with a PIN in a paired till's branch. */
export async function getPinLoginStaffRequest(params: IPinLoginStaffParams): Promise<IPinLoginStaff[]> {
  const res = await Axios.get<IApiEnvelope<IPinLoginStaff[]>>(AUTH_ENDPOINTS.pinLoginStaff, { params });
  return unwrapArray<IPinLoginStaff>(res.data);
}

/** `POST /v1/auth/pin-login` — the chosen staff member's PIN sign-in on a paired till. */
export async function cashierPinLoginRequest(body: ICashierPinLoginRequest): Promise<IAuthTokens> {
  const res = await Axios.post<IApiEnvelope<IAuthTokens>>(AUTH_ENDPOINTS.pinLogin, body);
  return res.data.data;
}

/** `POST /v1/auth/oauth/google/exchange` — trades the one-time code from Google's callback for tokens. */
export async function googleExchangeRequest(code: string): Promise<IAuthTokens> {
  const res = await Axios.post<IApiEnvelope<IAuthTokens>>(AUTH_ENDPOINTS.googleExchange, { code });
  return res.data.data;
}

/** `POST /v1/auth/register` — opens the owner's account and business. */
export async function registerRequest(body: IRegisterRequest): Promise<IRegisterResult> {
  const res = await Axios.post<IApiEnvelope<IRegisterResult>>(AUTH_ENDPOINTS.register, body);
  return res.data.data;
}

/** `POST /v1/auth/mfa/resend` — sends a fresh MFA code by email or SMS for a pending ticket. */
export async function sendVerificationRequest(body: IVerificationSendRequest): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(AUTH_ENDPOINTS.verifySend, body);
  return res.data.data;
}

/** `POST /v1/auth/verify` (planned) — checks the sign-up code. */
export async function confirmVerificationRequest(
  body: IVerificationConfirmRequest,
): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(AUTH_ENDPOINTS.verifyConfirm, body);
  return res.data.data;
}

/** `POST /v1/auth/mfa/challenge` — answers the login's MFA ticket with a code or a passkey. */
export async function mfaChallengeRequest(body: IMfaChallengeRequest): Promise<IAuthTokens> {
  const res = await Axios.post<IApiEnvelope<IAuthTokens>>(AUTH_ENDPOINTS.mfaChallenge, body);
  return res.data.data;
}

/** `POST /v1/auth/mfa/passkey-options` — the WebAuthn request options for this ticket. */
export async function mfaPasskeyOptionsRequest(mfaTicket: string): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(AUTH_ENDPOINTS.mfaPasskeyOptions, {
    mfa_ticket: mfaTicket,
  });
  return res.data.data;
}

/** `POST /v1/auth/passkey/options` — public options for direct passkey login. */
export async function passkeyOptionsRequest(
  identifier?: string,
): Promise<IPasskeyOptionsResponse> {
  const res = await Axios.post<IApiEnvelope<IPasskeyOptionsResponse>>(
    AUTH_ENDPOINTS.passkeyOptions,
    identifier ? { identifier } : {},
  );
  return res.data.data;
}

/** `POST /v1/auth/passkey/login` — direct passkey sign-in. */
export async function passkeyLoginRequest(body: IPasskeyLoginRequest): Promise<IAuthTokens> {
  const res = await Axios.post<IApiEnvelope<IAuthTokens>>(AUTH_ENDPOINTS.passkeyLogin, body);
  return res.data.data;
}

/** `GET /v1/me/passkeys` — list current user's enrolled passkeys. */
export async function listPasskeysRequest(): Promise<IPasskeyItem[]> {
  const res = await Axios.get<IApiEnvelope<IPasskeyItem[]>>(IDENTITY_ENDPOINTS.passkeys);
  return res.data.data;
}

/** `POST /v1/me/passkeys/options` — registration options for current user. */
export async function passkeyRegistrationOptionsRequest(): Promise<IPasskeyOptionsResponse> {
  const res = await Axios.post<IApiEnvelope<IPasskeyOptionsResponse>>(
    IDENTITY_ENDPOINTS.passkeyOptions,
  );
  return res.data.data;
}

/** `POST /v1/me/passkeys` — completes registration. */
export async function registerPasskeyRequest(
  body: IPasskeyRegisterRequest,
): Promise<IPasskeyItem> {
  const res = await Axios.post<IApiEnvelope<IPasskeyItem>>(
    IDENTITY_ENDPOINTS.passkeys,
    body,
  );
  return res.data.data;
}

/** `DELETE /v1/me/passkeys/{id}` — removes a passkey. */
export async function deletePasskeyRequest(id: string): Promise<void> {
  await Axios.delete<IApiEnvelope<null>>(IDENTITY_ENDPOINTS.passkey(id));
}

/** `POST /v1/auth/token/refresh` — rotates refresh token and issues new token pair. */
export async function refreshTokenRequest(body: { refresh_token: string }): Promise<IAuthTokens> {
  const res = await Axios.post<IApiEnvelope<IAuthTokens>>(AUTH_ENDPOINTS.tokenRefresh, body);
  return res.data.data;
}

/** `POST /v1/auth/logout` — revokes current access token and session. */
export async function logoutRequest(): Promise<void> {
  await Axios.post<IApiEnvelope<null>>(AUTH_ENDPOINTS.logout);
}

/** `POST /v1/auth/password/forgot` — requests password reset link or PIN dispatch. */
export async function forgotPasswordRequest(body: IForgotPasswordRequest): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(AUTH_ENDPOINTS.passwordForgot, body);
  return res.data.data;
}

/** `POST /v1/auth/password/resend` — resends active password reset code. */
export async function resendPasswordResetRequest(body: IForgotPasswordRequest): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(AUTH_ENDPOINTS.passwordResend, body);
  return res.data.data;
}

/** `POST /v1/auth/password/reset` — submits new password with reset token. */
export async function resetPasswordRequest(body: IResetPasswordRequest): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(AUTH_ENDPOINTS.passwordReset, body);
  return res.data.data;
}

