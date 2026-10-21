"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { acceptCustomerCartRequest, dismissCustomerCartRequest, listCustomerCartsRequest } from "@/services/shop.service";

const KEY = ["customer-carts"] as const;

export function useCustomerCartsQuery(enabled: boolean) {
  return useQuery({ queryKey: KEY, queryFn: listCustomerCartsRequest, enabled, refetchInterval: 5000, refetchOnWindowFocus: true });
}

export function useSettleCustomerCartMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, action }: { id: string; action: "accept" | "dismiss" }) => (action === "accept" ? acceptCustomerCartRequest(id) : dismissCustomerCartRequest(id)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}
