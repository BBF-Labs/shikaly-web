"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

import { usePayLookupMutation } from "@/hooks/use-pay";
import {
  describePayLookupError,
  isValidPayLookup,
  PAY_LOOKUP_GENERIC_ERROR,
  normalizeOrderNumber,
  normalizeStoreCode,
  payLinkRoute,
  type IPayLookupInput,
} from "@/lib";

export interface IPayLookupActions {
  submitting: boolean;
  error: string | null;
  submit: (input: IPayLookupInput) => void;
}

export function usePayLookupActions(): IPayLookupActions {
  const router = useRouter();
  const lookup = usePayLookupMutation();
  const [error, setError] = useState<string | null>(null);

  const submit = useCallback(
    (input: IPayLookupInput) => {
      if (!isValidPayLookup(input)) {
        setError(PAY_LOOKUP_GENERIC_ERROR);
        return;
      }
      setError(null);
      lookup.mutate(
        {
          store_code: normalizeStoreCode(input.storeCode),
          order_number: normalizeOrderNumber(input.orderNumber),
          phone_last4: input.phoneDigits,
        },
        {
          onSuccess: (result) => router.push(payLinkRoute(result.token)),
          onError: (failure) => setError(describePayLookupError(failure)),
        },
      );
    },
    [lookup, router],
  );

  return { submitting: lookup.isPending, error, submit };
}
