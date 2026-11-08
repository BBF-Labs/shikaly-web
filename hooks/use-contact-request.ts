"use client";

import { useMutation } from "@tanstack/react-query";

import { sendContactRequest } from "@/services/contact.service";

export function useContactRequestMutation() {
  return useMutation({ mutationFn: sendContactRequest });
}
