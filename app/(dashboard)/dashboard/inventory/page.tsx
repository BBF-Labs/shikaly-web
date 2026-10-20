"use client";

import { useMemo } from "react";
import { toast } from "sonner";

import { InventoryView, type IInventoryItem } from "@/components/dashboard";
import {
  useAdjustStockMutation,
  useBatchesQuery,
  useReceiveBatchMutation,
  useStockQuery,
} from "@/hooks/use-inventory";
import { useCategoriesQuery, useCreateProductMutation, useProductsQuery } from "@/hooks/use-products";
import { useBusinessesQuery } from "@/hooks/use-tenancy";
import type {
  IAdjustStockRequest,
  ICreateProductRequest,
  IReceiveBatchRequest,
  TStockAdjustmentReason,
} from "@/interface";
import { describeRequestError, PAGINATION, useScopeStore } from "@/lib";

const EMPTY_ITEMS: IInventoryItem[] = [];

export default function InventoryPage() {
  const businessId = useScopeStore((state) => state.businessId);
  const branchId = useScopeStore((state) => state.branchId);
  const businesses = useBusinessesQuery();
  const membership = businesses.data?.find((candidate) => candidate.id === businessId);
  const role = membership?.role ?? "owner";

  const activeBranchId = branchId && branchId !== "all" ? branchId : undefined;

  const stockQuery = useStockQuery(activeBranchId);
  const batchesQuery = useBatchesQuery(activeBranchId);
  const categoriesQuery = useCategoriesQuery();
  const productsQuery = useProductsQuery({ per_page: PAGINATION.MAX_PER_PAGE });
  const adjustMutation = useAdjustStockMutation();
  const createProductMutation = useCreateProductMutation();
  const receiveBatchMutation = useReceiveBatchMutation();

  const items = useMemo(() => {
    if (!productsQuery.data && !stockQuery.data) return undefined;

    const stockMap = new Map<string, number>();
    if (stockQuery.data) {
      for (const item of stockQuery.data) {
        const pId = item.product_id || item.id;
        if (pId) {
          const qty = (item as { quantity_on_hand?: number }).quantity_on_hand ?? item.current_stock ?? item.on_hand ?? 0;
          stockMap.set(pId, (stockMap.get(pId) ?? 0) + Number(qty));
        }
      }
    }

    const seenIds = new Set<string>();
    const result: IInventoryItem[] = [];

    if (productsQuery.data) {
      for (const prod of productsQuery.data) {
        seenIds.add(prod.id);
        result.push({
          id: prod.id,
          name: prod.name || "Unnamed Product",
          barcode: prod.barcode || prod.sku || "",
          priceMinor: prod.price_minor ?? 0,
          onHand: stockMap.get(prod.id) ?? 0,
          minThreshold: prod.low_stock_threshold ?? 10,
          category: prod.category_name || prod.category?.name || "General",
        });
      }
    }

    if (stockQuery.data) {
      for (const item of stockQuery.data) {
        const id = item.product_id || item.id || "";
        if (id && !seenIds.has(id)) {
          seenIds.add(id);
          result.push({
            id,
            name: item.name || item.product_name || "Unnamed Product",
            barcode: item.barcode || item.sku || "",
            priceMinor: item.price_minor ?? item.retail_price_minor ?? 0,
            onHand: (item as { quantity_on_hand?: number }).quantity_on_hand ?? item.current_stock ?? item.on_hand ?? 0,
            minThreshold: item.min_threshold ?? item.reorder_threshold ?? 10,
            category: item.category_name ?? item.category ?? "General",
          });
        }
      }
    }

    return result;
  }, [productsQuery.data, stockQuery.data]);

  const batches = useMemo(() => {
    if (!batchesQuery.data) return undefined;
    return batchesQuery.data.map((b) => {
      const qty = (b as { quantity?: number; quantity_on_hand?: number }).quantity ?? (b as { quantity_on_hand?: number }).quantity_on_hand ?? 0;
      const rawStatus = b.status as string | undefined;
      const isExpired = (b as { is_expired?: boolean }).is_expired ?? false;
      const daysToExpiry = (b as { days_to_expiry?: number | null }).days_to_expiry;

      let status: "expired" | "expiring_soon" | "sell_first" = "sell_first";
      if (rawStatus === "expired" || isExpired) {
        status = "expired";
      } else if (rawStatus === "expiring_soon" || (daysToExpiry !== null && daysToExpiry !== undefined && daysToExpiry <= 30)) {
        status = "expiring_soon";
      } else {
        status = "sell_first";
      }

      return {
        id: b.id,
        itemName: b.product_name ?? b.item_name ?? "Product",
        batchNumber: b.batch_no ?? b.batch_number ?? "",
        expiryDate: b.expires_on ?? b.expiry_date ?? "",
        quantity: qty,
        status,
      };
    });
  }, [batchesQuery.data]);

  const handleAddProduct = async (data: ICreateProductRequest) => {
    try {
      await createProductMutation.mutateAsync(data);
      toast.success(`Product "${data.name}" created successfully`);
      void productsQuery.refetch();
      void stockQuery.refetch();
      void categoriesQuery.refetch();
    } catch (error) {
      toast.error(describeRequestError(error) || "Failed to create product");
      throw error;
    }
  };

  const handleReceiveStock = async (data: IReceiveBatchRequest) => {
    const branchToUse = activeBranchId ?? membership?.branch_id;
    if (!branchToUse) {
      toast.error("Please select a branch to receive stock");
      return;
    }
    try {
      await receiveBatchMutation.mutateAsync({
        ...data,
        branch_id: branchToUse,
      });
      toast.success(data.batch_no ? `Batch ${data.batch_no} received into stock successfully` : "Stock received successfully");
      void batchesQuery.refetch();
      void stockQuery.refetch();
      void productsQuery.refetch();
    } catch (error) {
      toast.error(describeRequestError(error) || "Failed to receive stock batch");
      throw error;
    }
  };

  const handleAdjustStock = async (data: IAdjustStockRequest) => {
    const branchToUse = activeBranchId ?? membership?.branch_id;
    if (!branchToUse) {
      toast.error("Please select a branch to adjust stock");
      return;
    }
    try {
      await adjustMutation.mutateAsync({
        ...data,
        branch_id: branchToUse,
      });
      toast.success("Stock adjustment recorded successfully");
      void stockQuery.refetch();
      void batchesQuery.refetch();
      void productsQuery.refetch();
    } catch (error) {
      toast.error(describeRequestError(error) || "Failed to record stock adjustment");
      throw error;
    }
  };

  const handleSubmitCount = (payload: {
    counts: { id: string; counted: number; variance: number }[];
    reason: TStockAdjustmentReason;
    note?: string;
  }) => {
    const { counts, reason, note } = payload;
    if (counts.length === 0) return;
    const branchToUse = activeBranchId ?? membership?.branch_id;
    if (!branchToUse) {
      toast.error("Please select a branch to record stock count adjustments");
      return;
    }
    const itemsWithVariance = counts.filter((c) => c.variance !== 0);
    if (itemsWithVariance.length === 0) {
      toast.success("Stock count verified - no variances detected");
      return;
    }

    adjustMutation
      .mutateAsync({
        branch_id: branchToUse,
        reason: reason ?? "count",
        note: note || `Physical count adjustment (${itemsWithVariance.length} items adjusted)`,
        items: itemsWithVariance.map((c) => ({
          product_id: c.id,
          quantity_delta: c.variance,
        })),
      })
      .then(() => {
        toast.success(`Stock count adjustments recorded successfully (${itemsWithVariance.length} items updated)`);
        void stockQuery.refetch();
        void batchesQuery.refetch();
        void productsQuery.refetch();
      })
      .catch((error) => {
        toast.error(describeRequestError(error) || "Failed to submit stock count adjustments");
      });
  };

  return (
    <InventoryView
      role={role}
      businessType={membership?.category}
      categories={categoriesQuery.data}
      items={items ?? EMPTY_ITEMS}
      batches={batches}
      isLoading={
        (!items && (productsQuery.isLoading || stockQuery.isLoading)) ||
        batchesQuery.isLoading ||
        categoriesQuery.isLoading
      }
      onAddProduct={handleAddProduct}
      isAddingProduct={createProductMutation.isPending}
      onReceiveStock={handleReceiveStock}
      isReceivingStock={receiveBatchMutation.isPending}
      onAdjustStockSubmit={handleAdjustStock}
      isAdjustingStock={adjustMutation.isPending}
      onSubmitCount={handleSubmitCount}
    />
  );
}
