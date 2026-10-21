"use client";

import { useState } from "react";

import { PayTracker } from "@/components/pay";
import { usePayTrackDetailQuery, usePayTrackMutation } from "@/hooks/use-pay";
import type { IPayTrackOrder } from "@/interface";
import { describePayLookupError, normalizeLookupQuery, PAY_LOOKUP_GENERIC_ERROR } from "@/lib";

export default function PayTrackPage() {
  const search = usePayTrackMutation();
  const [error, setError] = useState<string | null>(null);
  const [orders, setOrders] = useState<IPayTrackOrder[] | null>(null);
  const [selected, setSelected] = useState<IPayTrackOrder | null>(null);
  const detail = usePayTrackDetailQuery(selected?.track ?? null);

  const handleSearch = (query: string) => {
    setError(null);
    search.mutate(
      { query: normalizeLookupQuery(query) },
      {
        onSuccess: (result) => {
          setOrders(result.orders);
          setSelected(result.orders.length === 1 ? result.orders[0] : null);
        },
        onError: (failure) => setError(describePayLookupError(failure) || PAY_LOOKUP_GENERIC_ERROR),
      },
    );
  };

  const handleBack = () => {
    if (orders && orders.length > 1 && selected) {
      setSelected(null);
      return;
    }
    setOrders(null);
    setSelected(null);
  };

  return (
    <PayTracker
      submitting={search.isPending}
      error={error}
      orders={orders}
      detail={detail.data}
      detailLoading={!!selected && detail.isLoading}
      onSearch={handleSearch}
      onSelect={setSelected}
      onBack={handleBack}
    />
  );
}
