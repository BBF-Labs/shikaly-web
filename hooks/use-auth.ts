"use client";

import { useMutation } from "@tanstack/react-query";

import {
  loginRequest,
  mfaChallengeRequest,
  mfaPasskeyOptionsRequest,
  registerRequest,
} from "@/services/auth.service";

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
