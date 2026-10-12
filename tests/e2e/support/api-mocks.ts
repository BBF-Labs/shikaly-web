/**
 * The response envelope every Shikaly API endpoint returns (`IApiEnvelope`), serialized for
 * `route.fulfill({ body })`. Pass `meta` for a paginated list (`{ total, last_page, ... }`).
 */
export const envelope = (data: unknown, meta?: Record<string, unknown>) =>
  JSON.stringify({
    status: true,
    code: "OK",
    message: "OK",
    data,
    ...(meta ? { meta } : {}),
    recovery_hint: null,
  });
