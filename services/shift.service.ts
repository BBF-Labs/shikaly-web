import type {
  IApiEnvelope,
  ICashUpRequest,
  IEndShiftRequest,
  IShift,
  IStartShiftRequest,
} from "@/interface";
import { getErrorStatus, SHIFT_ENDPOINTS } from "@/lib";
import Axios from "@/utils/axios";

const IDEMPOTENCY_HEADER = "Idempotency-Key";

/** `GET /v1/shifts/current` — the signed-in cashier's open shift, or null when there isn't one. */
export async function getCurrentShiftRequest(): Promise<IShift | null> {
  try {
    const res = await Axios.get<IApiEnvelope<IShift | null>>(SHIFT_ENDPOINTS.current);
    return res.data.data ?? null;
  } catch (error) {
    // Either shape of "no open shift" reads the same: a null body or a 404.
    if (getErrorStatus(error) === 404) return null;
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
  const res = await Axios.post<IApiEnvelope<IShift>>(SHIFT_ENDPOINTS.start, body, {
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
