import type {
  IApiEnvelope,
  IAuthority,
  IAuthSession,
  IChangePasswordRequest,
  IPasskeyItem,
  IPasskeyOptionsResponse,
  IPasskeyRegisterRequest,
  IProfile,
  IRecoveryCodesResponse,
  ITwoFactorConfirmResponse,
  ITwoFactorSetup,
  IUpdateProfileRequest,
  IUser,
} from "@/interface";
import { IDENTITY_ENDPOINTS } from "@/lib";
import Axios from "@/utils/axios";

/** `GET /v1/me` — the signed-in person, with their authorities. */
export async function getProfileRequest(): Promise<IProfile> {
  const res = await Axios.get<IApiEnvelope<IProfile>>(IDENTITY_ENDPOINTS.me);
  return res.data.data;
}

/** `PUT /v1/me` — update personal name, email, or phone. */
export async function updateProfileRequest(payload: IUpdateProfileRequest): Promise<IUser> {
  const res = await Axios.put<IApiEnvelope<IUser>>(IDENTITY_ENDPOINTS.me, payload);
  return res.data.data;
}

/** `POST /v1/me/password` — change personal password. */
export async function changePasswordRequest(payload: IChangePasswordRequest): Promise<void> {
  await Axios.post<IApiEnvelope<null>>(IDENTITY_ENDPOINTS.password, payload);
}

/** `GET /v1/me/passkeys` — list enrolled passkeys for the caller. */
export async function getPasskeysRequest(): Promise<IPasskeyItem[]> {
  const res = await Axios.get<IApiEnvelope<IPasskeyItem[]>>(IDENTITY_ENDPOINTS.passkeys);
  return res.data.data ?? [];
}

/** `POST /v1/me/passkeys/options` — generate WebAuthn registration options. */
export async function getPasskeyRegistrationOptionsRequest(): Promise<IPasskeyOptionsResponse> {
  const res = await Axios.post<IApiEnvelope<IPasskeyOptionsResponse>>(
    IDENTITY_ENDPOINTS.passkeyOptions,
  );
  return res.data.data;
}

/** `POST /v1/me/passkeys` — complete passkey enrollment by verifying attestation response. */
export async function registerPasskeyRequest(
  payload: IPasskeyRegisterRequest,
): Promise<IPasskeyItem> {
  const res = await Axios.post<IApiEnvelope<IPasskeyItem>>(IDENTITY_ENDPOINTS.passkeys, payload);
  return res.data.data;
}

/** `DELETE /v1/me/passkeys/{id}` — revoke/delete an enrolled passkey. */
export async function deletePasskeyRequest(passkeyId: string): Promise<void> {
  await Axios.delete<IApiEnvelope<null>>(IDENTITY_ENDPOINTS.passkey(passkeyId));
}

/** `GET /v1/auth/sessions` — list active sessions & connected devices. */
export async function getSessionsRequest(): Promise<IAuthSession[]> {
  const res = await Axios.get<IApiEnvelope<IAuthSession[]>>(IDENTITY_ENDPOINTS.sessions);
  return res.data.data ?? [];
}

/** `POST /v1/auth/sessions/revoke-others` — revoke all sessions except the current one. */
export async function revokeOtherSessionsRequest(): Promise<void> {
  await Axios.post<IApiEnvelope<null>>(IDENTITY_ENDPOINTS.revokeOtherSessions);
}

/** `DELETE /v1/auth/sessions/{id}` — revoke a specific session. */
export async function revokeSessionRequest(sessionId: string): Promise<void> {
  await Axios.delete<IApiEnvelope<null>>(IDENTITY_ENDPOINTS.session(sessionId));
}

/** `GET /v1/auth/authorities` — list granted permissions & scope for caller. */
export async function getAuthoritiesRequest(businessId?: string | null): Promise<IAuthority[]> {
  const res = await Axios.get<IApiEnvelope<IAuthority[]>>(IDENTITY_ENDPOINTS.authorities, {
    params: businessId ? { business_id: businessId } : undefined,
  });
  return res.data.data ?? [];
}

/** `POST /v1/me/two-factor/enable` — initialize TOTP 2FA setup (returns QR SVG, secret key, recovery codes). */
export async function enableTwoFactorRequest(): Promise<ITwoFactorSetup> {
  const res = await Axios.post<IApiEnvelope<ITwoFactorSetup>>(IDENTITY_ENDPOINTS.twoFactorEnable);
  return res.data.data;
}

/** `POST /v1/me/two-factor/confirm` — verify TOTP code to confirm & activate 2FA. */
export async function confirmTwoFactorRequest(
  code: string,
  provider?: string | null,
): Promise<ITwoFactorConfirmResponse> {
  const res = await Axios.post<IApiEnvelope<ITwoFactorConfirmResponse>>(
    IDENTITY_ENDPOINTS.twoFactorConfirm,
    { code, provider: provider?.trim() || undefined },
  );
  return res.data.data;
}

/** `DELETE /v1/me/two-factor` — disable 2FA for the account. */
export async function disableTwoFactorRequest(): Promise<void> {
  await Axios.delete<IApiEnvelope<null>>(IDENTITY_ENDPOINTS.twoFactorDisable);
}

/** `GET /v1/me/two-factor/recovery-codes` — retrieve existing recovery codes. */
export async function getRecoveryCodesRequest(): Promise<string[]> {
  const res = await Axios.get<IApiEnvelope<IRecoveryCodesResponse>>(
    IDENTITY_ENDPOINTS.twoFactorRecoveryCodes,
  );
  return res.data.data?.recovery_codes ?? [];
}

/** `POST /v1/me/two-factor/recovery-codes` — regenerate new recovery codes. */
export async function regenerateRecoveryCodesRequest(): Promise<string[]> {
  const res = await Axios.post<IApiEnvelope<IRecoveryCodesResponse>>(
    IDENTITY_ENDPOINTS.twoFactorRecoveryCodes,
  );
  return res.data.data?.recovery_codes ?? [];
}

