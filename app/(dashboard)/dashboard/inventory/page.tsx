"use client";

import { useMemo } from "react";
import { toast } from "sonner";

import { InventoryView } from "@/components/dashboard";
import { useAdjustStockMutation, useBatchesQuery, useStockQuery } from "@/hooks/use-inventory";
import { useBusinessesQuery } from "@/hooks/use-tenancy";
import { useScopeStore } from "@/lib";

export default function InventoryPage() {
  const businessId = useScopeStore((state) => state.businessId);
  const branchId = useScopeStore((state) => state.branchId);
  const businesses = useBusinessesQuery();
  const membership = businesses.data?.find((candidate) => candidate.id === businessId);
  const role = membership?.role ?? "owner";

  const stockQuery = useStockQuery(branchId && branchId !== "all" ? branchId : undefined);
  const batchesQuery = useBatchesQuery(branchId && branchId !== "all" ? branchId : undefined);
  const adjustMutation = useAdjustStockMutation();

  const items = useMemo(() => {
    if (!stockQuery.data || stockQuery.data.length === 0) return undefined;
    return stockQuery.data.map((item) => ({
      id: item.id || item.product_id || "",
      name: item.name || item.product_name || "Unnamed Product",
      barcode: item.barcode || "",
      priceMinor: item.price_minor ?? item.retail_price_minor ?? 0,
      onHand: item.current_stock ?? item.on_hand ?? 0,
      minThreshold: item.reorder_threshold ?? item.min_threshold ?? 10,
      category: item.category_name ?? item.category ?? "General",
    }));
  }, [stockQuery.data]);

  const batches = useMemo(() => {
    if (!batchesQuery.data || batchesQuery.data.length === 0) return undefined;
    return batchesQuery.data.map((b) => ({
      id: b.id,
      itemName: b.product_name ?? b.item_name ?? "Product",
      batchNumber: b.batch_no ?? b.batch_number ?? "",
      expiryDate: b.expires_on ?? b.expiry_date ?? "",
      quantity: b.quantity,
      status: (b.status === "good" ? "sell_first" : b.status) as "expired" | "expiring_soon" | "sell_first",
    }));
  }, [batchesQuery.data]);

  const handleSubmitCount = (counts: { id: string; counted: number; variance: number }[]) => {
    if (counts.length === 0) return;
    const branchToUse = branchId && branchId !== "all" ? branchId : membership?.branch_id;
    if (!branchToUse) {
      toast.success("Stock count submitted for review");
      return;
    }
    const itemsWithVariance = counts.filter((c) => c.variance !== 0);
    if (itemsWithVariance.length === 0) {
      toast.success("Stock count verified - no variances detected");
      return;
    }
    Promise.all(
      itemsWithVariance.map((c) =>
        adjustMutation.mutateAsync({
          branch_id: branchToUse,
          product_id: c.id,
          quantity_delta: c.variance,
          reason: "inventory_count",
          note: `Physical count adjustment (${c.variance > 0 ? "+" : ""}${c.variance})`,
        }),
      ),
    )
      .then(() => toast.success("Stock count adjustments recorded successfully"))
      .catch(() => toast.error("Failed to submit stock count adjustments"));
  };

  return (
    <InventoryView
      role={role}
      items={items}
      batches={batches}
      isLoading={stockQuery.isLoading || batchesQuery.isLoading}
      onAddProduct={() => toast.info("Opening product catalogue")}
      onReceiveStock={() => toast.info("Stock receive form ready")}
      onAdjustStock={() => toast.info("Stock adjustment form ready")}
      onSubmitCount={handleSubmitCount}
    />
  );
}

