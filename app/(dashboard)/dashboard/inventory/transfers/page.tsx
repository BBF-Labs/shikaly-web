"use client";

import { useMemo } from "react";
import { toast } from "sonner";

import { StockTransfersView } from "@/components/dashboard";
import {
  useCancelStockTransferMutation,
  useCreateStockTransferOrderMutation,
  useDispatchStockTransferMutation,
  useReceiveStockTransferMutation,
  useStockLocationsQuery,
  useStockQuery,
  useStockTransfersQuery,
  useBatchesQuery,
} from "@/hooks/use-inventory";
import { useBusinessesQuery } from "@/hooks/use-tenancy";
import type {
  ICreateStockTransferOrderRequest,
  IReceiveStockTransferRequest,
  IStockTransfer,
} from "@/interface";
import { useDownloadWaybillMutation } from "@/hooks/use-documents";
import {
  describeRequestError,
  downloadReceiptBlob,
  useScopeStore,
} from "@/lib";

export default function StockTransfersPage() {
  const businessId = useScopeStore((state) => state.businessId);
  const branchId = useScopeStore((state) => state.branchId);
  const businesses = useBusinessesQuery();
  const membership = businesses.data?.find(
    (candidate) => candidate.id === businessId,
  );
  const role = membership?.role ?? "owner";

  const activeBranchId = branchId && branchId !== "all" ? branchId : undefined;

  const transfersQuery = useStockTransfersQuery({
    branch_id: activeBranchId,
  });
  // Inter-location transfers require visibility over all business stock locations (warehouses & branches)
  const locationsQuery = useStockLocationsQuery();
  const waybillMutation = useDownloadWaybillMutation();
  const stockQuery = useStockQuery(activeBranchId);
  const batchesQuery = useBatchesQuery(activeBranchId);

  const createTransferMutation = useCreateStockTransferOrderMutation();
  const dispatchTransferMutation = useDispatchStockTransferMutation();
  const receiveTransferMutation = useReceiveStockTransferMutation();
  const cancelTransferMutation = useCancelStockTransferMutation();

  const items = useMemo(() => {
    if (batchesQuery.data && batchesQuery.data.length > 0) {
      return batchesQuery.data.map((b) => ({
        id: b.id,
        productId: b.product_id,
        name: b.product_name ?? "Product",
        barcode: b.batch_no ? `Batch: ${b.batch_no}` : "",
        onHand:
          (b as { quantity?: number; quantity_on_hand?: number }).quantity ??
          (b as { quantity_on_hand?: number }).quantity_on_hand ??
          0,
        batchId: b.id,
      }));
    }

    if (!stockQuery.data || stockQuery.data.length === 0) return [];
    return stockQuery.data.map((item) => {
      const id = item.product_id || item.id || "";
      return {
        id,
        productId: id,
        name: item.name || item.product_name || "Unnamed Product",
        barcode: item.barcode || "",
        onHand: item.current_stock ?? item.on_hand ?? 0,
        batchId: "",
      };
    });
  }, [stockQuery.data, batchesQuery.data]);

  const handleCreateTransfer = async (
    data: ICreateStockTransferOrderRequest,
  ) => {
    try {
      await createTransferMutation.mutateAsync(data);
      toast.success(
        data.auto_dispatch
          ? "Instant stock transfer completed"
          : "Stock transfer order drafted",
      );
    } catch (error) {
      toast.error(
        describeRequestError(error) || "Failed to create transfer order",
      );
      throw error;
    }
  };

  const handleDispatchTransfer = async (transferId: string) => {
    try {
      await dispatchTransferMutation.mutateAsync(transferId);
      toast.success("Stock transfer dispatched into transit");
    } catch (error) {
      toast.error(describeRequestError(error) || "Failed to dispatch transfer");
    }
  };

  const handleReceiveTransfer = async (
    transferId: string,
    body?: IReceiveStockTransferRequest,
  ) => {
    try {
      await receiveTransferMutation.mutateAsync({ transferId, body });
      toast.success("Stock transfer received at destination");
    } catch (error) {
      toast.error(describeRequestError(error) || "Failed to receive transfer");
    }
  };

  const handleDownloadWaybill = async (transfer: IStockTransfer) => {
    const locationName = (id: string) =>
      locationsQuery.data?.find((location) => location.id === id)?.name ??
      "Location";
    const productName = (id: string) =>
      items.find((item) => item.productId === id || item.id === id)?.name ??
      "Item";
    try {
      const { blob, number } = await waybillMutation.mutateAsync({
        transfer,
        snapshot: {
          reference: transfer.reference_no,
          from: locationName(transfer.source_location_id),
          to: locationName(transfer.destination_location_id),
          status: transfer.status,
          note: transfer.note ?? "",
          dispatched_at: transfer.dispatched_at ?? "",
          lines: (transfer.lines ?? []).map((line) => ({
            name: productName(line.product_id),
            quantity: line.quantity_dispatched,
          })),
        },
      });
      downloadReceiptBlob(
        blob,
        `waybill-${(number || transfer.reference_no).replace(/[^a-zA-Z0-9_-]/g, "_")}.pdf`,
      );
    } catch (error) {
      toast.error(describeRequestError(error) || "Failed to download waybill");
    }
  };

  const handleCancelTransfer = async (transferId: string, reason?: string) => {
    try {
      await cancelTransferMutation.mutateAsync({ transferId, reason });
      toast.success("Transfer cancelled; stock returned to source location");
    } catch (error) {
      toast.error(describeRequestError(error) || "Failed to cancel transfer");
    }
  };

  return (
    <StockTransfersView
      role={role}
      transfers={transfersQuery.data}
      locations={locationsQuery.data}
      items={items}
      isLoading={transfersQuery.isLoading || locationsQuery.isLoading}
      onCreateTransfer={handleCreateTransfer}
      onDispatchTransfer={handleDispatchTransfer}
      onReceiveTransfer={handleReceiveTransfer}
      onCancelTransfer={handleCancelTransfer}
      onDownloadWaybill={handleDownloadWaybill}
      isDownloadingWaybill={waybillMutation.isPending}
    />
  );
}
