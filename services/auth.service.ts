import type {
  IApiEnvelope,
  IAuthTokens,
  ICashierPinLoginRequest,
  IMfaChallengeRequest,
  IRegisterRequest,
  IRegisterResult,
  ILoginRequest,
  IVerificationConfirmRequest,
  IVerificationSendRequest,
  TLoginResult,
} from "@/interface";
import { AUTH_ENDPOINTS } from "@/lib";
import Axios from "@/utils/axios";

/** `POST /v1/auth/login` — tokens, or an MFA ticket when a second step is needed. */
export async function loginRequest(body: ILoginRequest): Promise<TLoginResult> {
  const res = await Axios.post<IApiEnvelope<TLoginResult>>(AUTH_ENDPOINTS.login, body);
  return res.data.data;
}

/** `POST /v1/auth/pin-login` — cashier PIN sign-in on a paired till. */
export async function cashierPinLoginRequest(body: ICashierPinLoginRequest): Promise<IAuthTokens> {
  const res = await Axios.post<IApiEnvelope<IAuthTokens>>(AUTH_ENDPOINTS.pinLogin, body);
  return res.data.data;
}

/** `POST /v1/auth/register` — opens the owner's account and business. */
export async function registerRequest(body: IRegisterRequest): Promise<IRegisterResult> {
  const res = await Axios.post<IApiEnvelope<IRegisterResult>>(AUTH_ENDPOINTS.register, body);
  return res.data.data;
}

/** `POST /v1/auth/verify/send` (planned) — sends the sign-up code by email or SMS; also resends. */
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
