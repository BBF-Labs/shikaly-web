import type {
  IApiEnvelope,
  ICashMovement,
  ICreateCashMovementRequest,
  ICashUpRequest,
  IEndShiftRequest,
  IPage,
  IShift,
  IStartShiftRequest,
} from "@/interface";
import {
  API_ERROR_CODES,
  getErrorCode,
  getErrorStatus,
  getOrCreateBrowserTerminalId,
  SHIFT_ENDPOINTS,
  unwrapArray,
  unwrapPage,
} from "@/lib";
import Axios from "@/utils/axios";

const IDEMPOTENCY_HEADER = "Idempotency-Key";

export interface IListShiftsParams {
  branch_id?: string;
  device_id?: string;
  cashier_user_id?: string;
  status?: string;
  page?: number;
  per_page?: number;
}

export async function listShiftsPageRequest(
  params?: IListShiftsParams,
): Promise<IPage<IShift>> {
  const res = await Axios.get<IApiEnvelope<IShift[]>>(SHIFT_ENDPOINTS.list, { params });
  return unwrapPage<IShift>(res.data);
}

export async function listShiftsRequest(params?: IListShiftsParams): Promise<IShift[]> {
  const res = await Axios.get<IApiEnvelope<IShift[]>>(SHIFT_ENDPOINTS.list, { params });
  return unwrapArray<IShift>(res.data);
}

/** `GET /v1/shifts/current` — the signed-in cashier's open shift, or null when there isn't one. */
export async function getCurrentShiftRequest(deviceId?: string | null): Promise<IShift | null> {
  try {
    const res = await Axios.get<IApiEnvelope<Record<string, unknown> | null>>(SHIFT_ENDPOINTS.current, {
      params: deviceId ? { device_id: deviceId } : undefined,
    });
    const data = res.data?.data;
    if (!data) return null;
    return {
      ...(data as unknown as IShift),
      status: (data.status ?? (data.closed_at ? "closed" : "open")) as "open" | "closed",
    };
  } catch (error) {
    // Either shape of "no open shift" reads the same: a null body or a 404 / NO_ACTIVE_SHIFT.
    if (getErrorStatus(error) === 404 || getErrorCode(error) === API_ERROR_CODES.NO_ACTIVE_SHIFT) {
      return null;
    }
    throw error;
  }
}

/** `POST /v1/shifts/start` — opens a shift with the counted float. */
export async function startShiftRequest({
  body,
  idempotencyKey,
}: {
  body: IStartShiftRequest;
  idempotencyKey: string;
}): Promise<IShift> {
  const payload: IStartShiftRequest = {
    ...body,
    device_id: body.device_id || getOrCreateBrowserTerminalId(),
  };
  const res = await Axios.post<IApiEnvelope<IShift>>(SHIFT_ENDPOINTS.start, payload, {
    headers: { [IDEMPOTENCY_HEADER]: idempotencyKey },
  });
  return res.data.data;
}

/** `POST /v1/shifts/cash-up` — submits the blind count; returns the shift with its reconciliation. */
export async function cashUpShiftRequest({
  body,
  idempotencyKey,
}: {
  body: ICashUpRequest;
  idempotencyKey: string;
}): Promise<IShift> {
  const payload = {
    shift_id: body.shift_id ?? null,
    device_id: body.device_id ?? null,
    counted_cash_minor: body.counted_cash_minor,
    notes: body.notes ?? body.note ?? null,
  };
  const res = await Axios.post<IApiEnvelope<IShift>>(SHIFT_ENDPOINTS.cashUp, payload, {
    headers: { [IDEMPOTENCY_HEADER]: idempotencyKey },
  });
  return res.data.data;
}

/** `POST /v1/shifts/end` — closes the counted shift. */
export async function endShiftRequest(body: IEndShiftRequest): Promise<IShift> {
  const payload = {
    shift_id: body.shift_id ?? null,
    device_id: body.device_id ?? null,
    counted_cash_minor: body.counted_cash_minor,
    notes: body.notes ?? null,
  };
  const res = await Axios.post<IApiEnvelope<IShift>>(SHIFT_ENDPOINTS.end, payload);
  return res.data.data;
}

/** `GET /v1/pos/shifts/{shift}/cash-movements` — pay-ins, payouts and drops on a shift. */
export async function listCashMovementsRequest(shiftId: string): Promise<ICashMovement[]> {
  const res = await Axios.get<IApiEnvelope<ICashMovement[]>>(SHIFT_ENDPOINTS.cashMovements(shiftId));
  return unwrapArray<ICashMovement>(res.data);
}

/** `POST /v1/pos/shifts/{shift}/cash-movements` — `client_operation_id` makes a replay safe. */
export async function createCashMovementRequest({
  shiftId,
  body,
}: {
  shiftId: string;
  body: ICreateCashMovementRequest;
}): Promise<ICashMovement> {
  const res = await Axios.post<IApiEnvelope<ICashMovement>>(SHIFT_ENDPOINTS.cashMovements(shiftId), body, {
    headers: { [IDEMPOTENCY_HEADER]: body.client_operation_id },
  });
  return res.data.data;
}
