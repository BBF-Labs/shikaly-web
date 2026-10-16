"use client";

import { toast } from "sonner";

import { InventoryView } from "@/components/dashboard";
import { useBusinessesQuery } from "@/hooks/use-tenancy";
import { useScopeStore } from "@/lib";

export default function InventoryPage() {
  const businessId = useScopeStore((state) => state.businessId);
  const businesses = useBusinessesQuery();
  const membership = businesses.data?.find((candidate) => candidate.id === businessId);
  const role = membership?.role ?? "owner";

  return (
    <InventoryView
      role={role}
      onAddProduct={() => toast.info("Product added")}
      onReceiveStock={() => toast.info("Stock received")}
      onAdjustStock={() => toast.info("Stock adjusted")}
      onSubmitCount={() => toast.success("Stock count submitted for review")}
    />
  );
}
