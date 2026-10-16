"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { IChangePasswordRequest, IUpdateProfileRequest } from "@/interface";
import { queryKeys, registerPasskey } from "@/lib";
import {
  changePasswordRequest,
  confirmTwoFactorRequest,
  deletePasskeyRequest,
  disableTwoFactorRequest,
  enableTwoFactorRequest,
  getAuthoritiesRequest,
  getPasskeyRegistrationOptionsRequest,
  getPasskeysRequest,
  getProfileRequest,
  getRecoveryCodesRequest,
  getSessionsRequest,
  regenerateRecoveryCodesRequest,
  registerPasskeyRequest,
  revokeOtherSessionsRequest,
  revokeSessionRequest,
  updateProfileRequest,
} from "@/services/identity.service";

/** The signed-in person's profile; idle until there's a session. */
export function useProfileQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.identity.profile(),
    queryFn: getProfileRequest,
    enabled,
    staleTime: 5 * 60 * 1000,
  });
}

/** Enrolled passkeys for the authenticated user. */
export function usePasskeysQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.identity.passkeys(),
    queryFn: getPasskeysRequest,
    enabled,
  });
}

/** Active sessions and connected devices for the authenticated user. */
export function useSessionsQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.identity.sessions(),
    queryFn: getSessionsRequest,
    enabled,
  });
}

/** Effective authorities and permissions for the authenticated user. */
export function useAuthoritiesQuery(businessId?: string | null, enabled = true) {
  return useQuery({
    queryKey: queryKeys.identity.authorities(businessId),
    queryFn: () => getAuthoritiesRequest(businessId),
    enabled,
  });
}

/** Updates personal profile details (name, email, phone). */
export function useUpdateProfileMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: IUpdateProfileRequest) => updateProfileRequest(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.identity.profile() });
    },
  });
}

/** Changes user password. */
export function useChangePasswordMutation() {
  return useMutation({
    mutationFn: (payload: IChangePasswordRequest) => changePasswordRequest(payload),
  });
}

/** Enrolls a new WebAuthn passkey via browser ceremony. */
export function useRegisterPasskeyMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      const optionsResponse = await getPasskeyRegistrationOptionsRequest();
      const credential = await registerPasskey(optionsResponse.options);
      return registerPasskeyRequest({
        name,
        challenge_ticket: optionsResponse.challenge_ticket,
        credential,
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.identity.passkeys() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.identity.profile() });
    },
  });
}

/** Revokes/deletes an enrolled passkey. */
export function useDeletePasskeyMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (passkeyId: string) => deletePasskeyRequest(passkeyId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.identity.passkeys() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.identity.profile() });
    },
  });
}

/** Revokes a specific active session. */
export function useRevokeSessionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (sessionId: string) => revokeSessionRequest(sessionId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.identity.sessions() });
    },
  });
}

/** Revokes all other active sessions except the caller's current one. */
export function useRevokeOtherSessionsMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => revokeOtherSessionsRequest(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.identity.sessions() });
    },
  });
}

/** Retrieves user two-factor recovery codes. */
export function useRecoveryCodesQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.identity.recoveryCodes(),
    queryFn: getRecoveryCodesRequest,
    enabled,
  });
}

/** Initializes TOTP setup (returns QR code SVG, secret, recovery codes). */
export function useEnableTwoFactorMutation() {
  return useMutation({
    mutationFn: () => enableTwoFactorRequest(),
  });
}

/** Confirms TOTP setup using 6-digit code and optional provider. */
export function useConfirmTwoFactorMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { code: string; provider?: string | null } | string) => {
      const code = typeof payload === "string" ? payload : payload.code;
      const provider = typeof payload === "string" ? undefined : payload.provider;
      return confirmTwoFactorRequest(code, provider);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.identity.profile() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.identity.recoveryCodes() });
    },
  });
}

/** Disables two-factor authentication. */
export function useDisableTwoFactorMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => disableTwoFactorRequest(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.identity.profile() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.identity.recoveryCodes() });
    },
  });
}

/** Regenerates fresh two-factor recovery codes. */
export function useRegenerateRecoveryCodesMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => regenerateRecoveryCodesRequest(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.identity.recoveryCodes() });
    },
  });
}

