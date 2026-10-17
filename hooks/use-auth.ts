"use client";

import { useMutation } from "@tanstack/react-query";

import {
  cashierPinLoginRequest,
  confirmVerificationRequest,
  loginRequest,
  mfaChallengeRequest,
  mfaPasskeyOptionsRequest,
  passkeyLoginRequest,
  passkeyOptionsRequest,
  registerRequest,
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
