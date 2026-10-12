import { expect, test } from "@playwright/test";

import { shouldRetryQuery } from "@/lib/query-client";
import { getErrorStatus } from "@/lib/errors";

const httpError = (status: number) => ({ response: { status, data: {} } });
const networkError = { message: "Network Error" };

test.describe("getErrorStatus", () => {
  test("reads the response status, or undefined when no response came back", () => {
    expect(getErrorStatus(httpError(403))).toBe(403);
    expect(getErrorStatus(networkError)).toBeUndefined();
    expect(getErrorStatus(undefined)).toBeUndefined();
  });
});

test.describe("shouldRetryQuery", () => {
  for (const status of [400, 401, 403, 404, 409, 422]) {
    test(`never retries a ${status}`, () => {
      expect(shouldRetryQuery(0, httpError(status))).toBe(false);
    });
  }

  for (const status of [408, 429]) {
    test(`retries a ${status}`, () => {
      expect(shouldRetryQuery(0, httpError(status))).toBe(true);
    });
  }

  for (const status of [500, 502, 503, 504]) {
    test(`retries a ${status}`, () => {
      expect(shouldRetryQuery(0, httpError(status))).toBe(true);
    });
  }

  test("retries a network error or timeout (no response)", () => {
    expect(shouldRetryQuery(0, networkError)).toBe(true);
  });

  test("retries at most twice, so a failing read makes 3 requests in total", () => {
    expect(shouldRetryQuery(0, httpError(500))).toBe(true);
    expect(shouldRetryQuery(1, httpError(500))).toBe(true);
    expect(shouldRetryQuery(2, httpError(500))).toBe(false);
    expect(shouldRetryQuery(2, networkError)).toBe(false);
    expect(shouldRetryQuery(2, httpError(429))).toBe(false);
  });
});
