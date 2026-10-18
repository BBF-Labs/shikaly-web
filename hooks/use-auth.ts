"use client";

import { useMutation } from "@tanstack/react-query";

import {
  cashierPinLoginRequest,
  confirmVerificationRequest,
  forgotPasswordRequest,
  loginRequest,
  logoutRequest,
  mfaChallengeRequest,
  mfaPasskeyOptionsRequest,
  passkeyLoginRequest,
  passkeyOptionsRequest,
  refreshTokenRequest,
  registerRequest,
  resetPasswordRequest,
  sendVerificationRequest,
} from "@/services/auth.service";

/** Cashier PIN sign-in on a paired till. */
export function useCashierPinLoginMutation() {
  return useMutation({ mutationFn: cashierPinLoginRequest });
}

/** Signs in with an email or phone and a password. */
export function useLoginMutation() {
  return useMutation({ mutationFn: loginRequest });
}

/** Creates an owner account and its business. */
export function useRegisterMutation() {
  return useMutation({ mutationFn: registerRequest });
}

/** Answers a pending login's MFA ticket. */
export function useMfaChallengeMutation() {
  return useMutation({ mutationFn: mfaChallengeRequest });
}

/** Fetches the passkey options for a pending login's MFA ticket. */
export function useMfaPasskeyOptionsMutation() {
  return useMutation({ mutationFn: mfaPasskeyOptionsRequest });
}

export function usePasskeyOptionsMutation() {
  return useMutation({ mutationFn: passkeyOptionsRequest });
}

export function usePasskeyLoginMutation() {
  return useMutation({ mutationFn: passkeyLoginRequest });
}

/** Sends (or resends) the sign-up confirmation code. */
export function useSendVerificationMutation() {
  return useMutation({ mutationFn: sendVerificationRequest });
}

/** Checks the sign-up confirmation code. */
export function useConfirmVerificationMutation() {
  return useMutation({ mutationFn: confirmVerificationRequest });
}

/** Revokes current access token and session on the server. */
export function useLogoutMutation() {
  return useMutation({ mutationFn: logoutRequest });
}

/** Rotates refresh token and gets new token pair. */
export function useRefreshTokenMutation() {
  return useMutation({ mutationFn: refreshTokenRequest });
}

/** Dispatches a password reset link to user email. */
export function useForgotPasswordMutation() {
  return useMutation({ mutationFn: forgotPasswordRequest });
}

/** Submits new password with verification token. */
export function useResetPasswordMutation() {
  return useMutation({ mutationFn: resetPasswordRequest });
}
