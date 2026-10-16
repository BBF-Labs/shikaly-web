import type {
  IAdjustStockRequest,
  IApiEnvelope,
  IBatchItem,
  ILowStockAlert,
  IReceiveBatchRequest,
  IStockItem,
  ITransferStockRequest,
} from "@/interface";
import { INVENTORY_ENDPOINTS, PAGINATION, unwrapArray } from "@/lib";
import Axios from "@/utils/axios";

/** `GET /v1/inventory/stock` — stock levels for products across branches. */
export async function getStockLevelsRequest(query: { branch_id?: string } = {}): Promise<IStockItem[]> {
  const res = await Axios.get<IApiEnvelope<IStockItem[]>>(INVENTORY_ENDPOINTS.stock, {
    params: { ...query, per_page: PAGINATION.MAX_PER_PAGE },
  });
  return unwrapArray<IStockItem>(res.data);
}

/** `GET /v1/inventory/low-stock` — products at or below the reorder threshold. */
export async function getLowStockRequest(query: { branch_id?: string } = {}): Promise<ILowStockAlert[]> {
  const res = await Axios.get<IApiEnvelope<ILowStockAlert[]>>(INVENTORY_ENDPOINTS.lowStock, {
    params: query,
  });
  return unwrapArray<ILowStockAlert>(res.data);
}

/** `GET /v1/inventory/batches` — FEFO batches with expiration dates and quantities. */
export async function getBatchesRequest(query: { branch_id?: string } = {}): Promise<IBatchItem[]> {
  const res = await Axios.get<IApiEnvelope<IBatchItem[]>>(INVENTORY_ENDPOINTS.batches, {
    params: query,
  });
  return unwrapArray<IBatchItem>(res.data);
}

/** `POST /v1/inventory/adjustments` — records stock counts, damages, or manual corrections. */
export async function adjustStockRequest(body: IAdjustStockRequest): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(INVENTORY_ENDPOINTS.adjustments, body);
  return res.data.data;
}

/** `POST /v1/inventory/batches` — receives a new batch into branch inventory. */
export async function receiveBatchRequest(body: IReceiveBatchRequest): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(INVENTORY_ENDPOINTS.batches, body);
  return res.data.data;
}

/** `POST /v1/inventory/transfers` — transfers inventory items between branches. */
export async function transferStockRequest(body: ITransferStockRequest): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(INVENTORY_ENDPOINTS.transfers, body);
  return res.data.data;
}
