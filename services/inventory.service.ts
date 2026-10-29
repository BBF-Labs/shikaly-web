import type {
  IDocument,
  IAdjustStockRequest,
  ICreateSupplierRequest,
  IMergeSuppliersRequest,
  ISupplier,
  TUpdateSupplierRequest,
  IApiEnvelope,
  IBatchItem,
  ICreateStockLocationRequest,
  ICreateStockTransferOrderRequest,
  ILowStockAlert,
  IReceiveBatchRequest,
  IReceiveStockTransferRequest,
  IStockItem,
  IStockLocation,
  IStockTransfer,
  ITransferStockRequest,
  IPage,
} from "@/interface";
import {
  createAttemptKeys,
  INVENTORY_ENDPOINTS,
  PAGINATION,
  STOCK_ENDPOINTS,
  unwrapArray,
  unwrapPage,
} from "@/lib";
import Axios from "@/utils/axios";

/** `GET /v1/inventory/stock` — stock levels for products across branches. */
export async function getStockLevelsRequest(
  query: { branch_id?: string } = {},
): Promise<IStockItem[]> {
  const res = await Axios.get<IApiEnvelope<IStockItem[]>>(
    INVENTORY_ENDPOINTS.stock,
    {
      params: { ...query, per_page: PAGINATION.MAX_PER_PAGE },
    },
  );
  return unwrapArray<IStockItem>(res.data);
}

/** `GET /v1/inventory/low-stock` — products at or below the reorder threshold. */
export async function getLowStockRequest(
  query: { branch_id?: string } = {},
): Promise<ILowStockAlert[]> {
  const res = await Axios.get<IApiEnvelope<ILowStockAlert[]>>(
    INVENTORY_ENDPOINTS.lowStock,
    {
      params: query,
    },
  );
  return unwrapArray<ILowStockAlert>(res.data);
}

/** `GET /v1/inventory/batches` — FEFO batches with expiration dates and quantities. */
export async function getBatchesRequest(
  query: { branch_id?: string } = {},
): Promise<IBatchItem[]> {
  const res = await Axios.get<IApiEnvelope<IBatchItem[]>>(
    INVENTORY_ENDPOINTS.batches,
    {
      params: query,
    },
  );
  return unwrapArray<IBatchItem>(res.data);
}

/** `GET /v1/inventory/batches` — paginated FEFO batches with expiration dates and quantities. */
export async function getBatchesPageRequest(
  query: {
    branch_id?: string;
    page?: number;
    per_page?: number;
    search?: string;
  } = {},
): Promise<IPage<IBatchItem>> {
  const res = await Axios.get<IApiEnvelope<IBatchItem[]>>(
    INVENTORY_ENDPOINTS.batches,
    {
      params: query,
    },
  );
  return unwrapPage<IBatchItem>(res.data);
}

const adjustmentAttemptKeys = createAttemptKeys();

/** `POST /v1/inventory/adjustments` — records stock counts, damages, or manual corrections. A retry of the same adjustment reuses its Idempotency-Key. */
export async function adjustStockRequest(
  body: IAdjustStockRequest,
): Promise<unknown> {
  const key = adjustmentAttemptKeys.keyFor("inv.adjust", body);
  const res = await Axios.post<IApiEnvelope<unknown>>(
    INVENTORY_ENDPOINTS.adjustments,
    body,
    {
      headers: { "Idempotency-Key": key },
    },
  );
  adjustmentAttemptKeys.settle("inv.adjust", body);
  return res.data.data;
}

/** `POST /v1/inventory/batches` — receives a new batch into branch inventory. */
export async function receiveBatchRequest(
  body: IReceiveBatchRequest,
): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(
    INVENTORY_ENDPOINTS.batches,
    body,
  );
  return res.data.data;
}

/** `POST /v1/inventory/transfers` — transfers inventory items between branches. */
export async function transferStockRequest(
  body: ITransferStockRequest,
): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(
    INVENTORY_ENDPOINTS.transfers,
    body,
  );
  return res.data.data;
}

/** `GET /v1/stock/locations` — lists stock locations (branch stores, warehouses, quarantine). */
export async function getStockLocationsRequest(
  params: { branch_id?: string; active_only?: boolean } = {},
): Promise<IStockLocation[]> {
  const res = await Axios.get<IApiEnvelope<IStockLocation[]>>(
    STOCK_ENDPOINTS.locations,
    { params },
  );
  return unwrapArray<IStockLocation>(res.data, "locations");
}

/** `POST /v1/stock/locations` — creates a new warehouse or branch stock location. */
export async function createStockLocationRequest(
  body: ICreateStockLocationRequest,
): Promise<IStockLocation> {
  const res = await Axios.post<IApiEnvelope<IStockLocation>>(
    STOCK_ENDPOINTS.createLocation,
    body,
  );
  return res.data.data;
}

/** `POST /v1/stock/locations/{id}/archive` — archives an empty stock location. */
export async function archiveStockLocationRequest(
  locationId: string,
): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(
    STOCK_ENDPOINTS.archiveLocation(locationId),
  );
  return res.data.data;
}

/** `GET /v1/stock/transfers` — lists inter-location stock transfer orders. */
export async function getStockTransfersRequest(
  params: { status?: string; branch_id?: string } = {},
): Promise<IStockTransfer[]> {
  const res = await Axios.get<IApiEnvelope<IStockTransfer[]>>(
    STOCK_ENDPOINTS.transfers,
    { params },
  );
  return unwrapArray<IStockTransfer>(res.data);
}

/** `GET /v1/stock/transfers` — paginated inter-location stock transfer orders. */
export async function getStockTransfersPageRequest(
  params: {
    status?: string;
    branch_id?: string;
    page?: number;
    per_page?: number;
    search?: string;
  } = {},
): Promise<IPage<IStockTransfer>> {
  const res = await Axios.get<IApiEnvelope<IStockTransfer[]>>(
    STOCK_ENDPOINTS.transfers,
    { params },
  );
  return unwrapPage<IStockTransfer>(res.data);
}

/** `GET /v1/stock/transfers/{id}` — retrieves an individual transfer order with line items. */
export async function getStockTransferRequest(
  transferId: string,
): Promise<IStockTransfer> {
  const res = await Axios.get<IApiEnvelope<IStockTransfer>>(
    STOCK_ENDPOINTS.transfer(transferId),
  );
  return res.data.data;
}

/** `POST /v1/stock/transfers` — creates an inter-location stock transfer order. */
export async function createStockTransferOrderRequest(
  body: ICreateStockTransferOrderRequest,
): Promise<IStockTransfer> {
  const res = await Axios.post<IApiEnvelope<IStockTransfer>>(
    STOCK_ENDPOINTS.createTransfer,
    body,
  );
  return res.data.data;
}

/** `POST /v1/stock/transfers/{id}/dispatch` — dispatches stock items into transit. */
export async function dispatchStockTransferRequest(
  transferId: string,
): Promise<IStockTransfer> {
  const res = await Axios.post<IApiEnvelope<IStockTransfer>>(
    STOCK_ENDPOINTS.dispatchTransfer(transferId),
  );
  return res.data.data;
}

/** `POST /v1/stock/transfers/{id}/receive` — receives dispatched items at destination location. */
export async function receiveStockTransferRequest(
  transferId: string,
  body: IReceiveStockTransferRequest = {},
): Promise<IStockTransfer> {
  const res = await Axios.post<IApiEnvelope<IStockTransfer>>(
    STOCK_ENDPOINTS.receiveTransfer(transferId),
    body,
  );
  return res.data.data;
}

/** `POST /v1/stock/transfers/{id}/cancel` — cancels in-transit transfer and returns stock to source. */
export async function cancelStockTransferRequest(
  transferId: string,
  body: { reason?: string } = {},
): Promise<IStockTransfer> {
  const res = await Axios.post<IApiEnvelope<IStockTransfer>>(
    STOCK_ENDPOINTS.cancelTransfer(transferId),
    body,
  );
  return res.data.data;
}

/** `POST /v1/inventory/transfers/{id}/document` — the backend issues (or reuses) the transfer's waybill. */
export async function issueTransferDocumentRequest(
  transferId: string,
): Promise<IDocument> {
  const res = await Axios.post<IApiEnvelope<IDocument>>(
    INVENTORY_ENDPOINTS.transferDocument(transferId),
  );
  return res.data.data;
}

/** `GET /v1/inventory/suppliers` — suppliers, most recently used first, optionally filtered by name. */
export async function getSuppliersRequest(
  params: { q?: string; limit?: number } = {},
): Promise<ISupplier[]> {
  const res = await Axios.get<IApiEnvelope<ISupplier[]>>(
    INVENTORY_ENDPOINTS.suppliers,
    { params },
  );
  return unwrapArray<ISupplier>(res.data);
}

/** `POST /v1/inventory/suppliers` — creates a supplier, or returns the one with an equivalent name. */
export async function createSupplierRequest(
  body: ICreateSupplierRequest,
): Promise<ISupplier> {
  const res = await Axios.post<IApiEnvelope<ISupplier>>(
    INVENTORY_ENDPOINTS.suppliers,
    body,
  );
  return res.data.data;
}

/** `PATCH /v1/inventory/suppliers/{id}` — renames a supplier or updates its contact details. */
export async function updateSupplierRequest({
  id,
  body,
}: {
  id: string;
  body: TUpdateSupplierRequest;
}): Promise<ISupplier> {
  const res = await Axios.patch<IApiEnvelope<ISupplier>>(
    INVENTORY_ENDPOINTS.supplier(id),
    body,
  );
  return res.data.data;
}

/** `POST /v1/inventory/suppliers/{id}/merge` — folds duplicate suppliers into this one. */
export async function mergeSuppliersRequest({
  id,
  body,
}: {
  id: string;
  body: IMergeSuppliersRequest;
}): Promise<ISupplier> {
  const res = await Axios.post<IApiEnvelope<ISupplier>>(
    INVENTORY_ENDPOINTS.mergeSuppliers(id),
    body,
  );
  return res.data.data;
}
