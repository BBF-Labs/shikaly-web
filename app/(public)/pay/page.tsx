"use client";

import { PayLookupForm } from "@/components/pay";
import { usePayLookupActions } from "@/hooks/use-pay-lookup-actions";

export default function PayLookupPage() {
  const { submitting, error, submit } = usePayLookupActions();
  return <PayLookupForm submitting={submitting} error={error} onSubmit={submit} />;
}
