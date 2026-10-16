"use client";

import { useMutation } from "@tanstack/react-query";

import { stepUpRequest } from "@/services/step-up.service";

/** Re-confirms the signed-in person for a sensitive action and returns a single-use ticket. */
export function useStepUpMutation() {
  return useMutation({ mutationFn: stepUpRequest });
}
