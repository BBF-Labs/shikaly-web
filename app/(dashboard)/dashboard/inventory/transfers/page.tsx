"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";

import { StockTransfersView } from "@/components/dashboard";
import {
  useCancelStockTransferMutation,
  useCreateStockTransferOrderMutation,
  useDispatchStockTransferMutation,
  useReceiveStockTransferMutation,
  useStockLocationsQuery,
  useStockQuery,
  useStockTransfersPageQuery,
  useBatchesQuery,
} from "@/hooks/use-inventory";
import { useProfileQuery } from "@/hooks/use-profile";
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
  const profile = useProfileQuery();
  const membership = businesses.data?.find(
    (candidate) => candidate.id === businessId,
  );
  const role = membership?.role ?? "owner";

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string>("all");

  const activeBranchId = branchId && branchId !== "all" ? branchId : undefined;

  const transfersQuery = useStockTransfersPageQuery({
    branch_id: activeBranchId,
    status: status !== "all" ? status : undefined,
    page,
    per_page: pageSize,
    search: search.trim() || undefined,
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
      return batchesQuery.data.flatMap((b) =>
        b.variant_id
          ? [
              {
                id: b.id,
                variantId: b.variant_id,
                name: b.display_name ?? b.product_name ?? "Product",
                barcode: b.batch_no ? `Batch: ${b.batch_no}` : "",
                onHand:
                  (b as { quantity?: number; quantity_on_hand?: number }).quantity ??
                  (b as { quantity_on_hand?: number }).quantity_on_hand ??
                  0,
                batchId: b.id,
              },
            ]
          : [],
      );
    }

    if (!stockQuery.data || stockQuery.data.length === 0) return [];
    return stockQuery.data.flatMap((item) =>
      item.variant_id
        ? [
            {
              id: item.variant_id,
              variantId: item.variant_id,
              name: item.display_name || item.name || "Unnamed Product",
              barcode: item.barcode || "",
              onHand: item.quantity_on_hand ?? item.current_stock ?? item.on_hand ?? 0,
              batchId: "",
            },
          ]
        : [],
    );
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
    try {
      const { blob, number } = await waybillMutation.mutateAsync(transfer.id);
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
      authorities={profile.data?.authorities}
      transfers={transfersQuery.data?.items}
      locations={locationsQuery.data}
      items={items}
      isLoading={transfersQuery.isLoading || locationsQuery.isLoading}
      currentPage={page}
      pageSize={pageSize}
      totalItems={transfersQuery.data?.total ?? 0}
      onPageChange={setPage}
      onPageSizeChange={(newSize) => {
        setPageSize(newSize);
        setPage(1);
      }}
      searchQuery={search}
      onSearchChange={(newSearch) => {
        setSearch(newSearch);
        setPage(1);
      }}
      statusFilter={status}
      onStatusFilterChange={(newStatus) => {
        setStatus(newStatus);
        setPage(1);
      }}
      onCreateTransfer={handleCreateTransfer}
      onDispatchTransfer={handleDispatchTransfer}
      onReceiveTransfer={handleReceiveTransfer}
      onCancelTransfer={handleCancelTransfer}
      onDownloadWaybill={handleDownloadWaybill}
      isDownloadingWaybill={waybillMutation.isPending}
    />
  );
}
