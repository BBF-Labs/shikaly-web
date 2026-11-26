import { expect, test } from "@playwright/test";

import { bearerToken, isRefreshRejected, withRefreshLock } from "@/lib/auth-refresh";

function httpError(status: number, code?: string) {
  return { response: { status, data: code ? { code } : {} } };
}

test.describe("isRefreshRejected", () => {
  test("a reused or unknown refresh token ends the session", () => {
    expect(isRefreshRejected(httpError(401, "TOKEN_REUSE_DETECTED"))).toBe(true);
    expect(isRefreshRejected(httpError(401))).toBe(true);
    expect(isRefreshRejected(httpError(403, "ACCOUNT_SUSPENDED"))).toBe(true);
  });

  test("network errors, timeouts and server errors keep the session", () => {
    expect(isRefreshRejected(new Error("Network Error"))).toBe(false);
    expect(isRefreshRejected({ code: "ECONNABORTED" })).toBe(false);
    expect(isRefreshRejected(httpError(500))).toBe(false);
    expect(isRefreshRejected(httpError(503))).toBe(false);
    expect(isRefreshRejected(httpError(429, "RATE_LIMITED"))).toBe(false);
  });

  test("a 401 with an unrelated code is not a refresh rejection", () => {
    expect(isRefreshRejected(httpError(401, "DEVICE_TOKEN_INVALID"))).toBe(false);
  });
});

test.describe("withRefreshLock", () => {
  test("concurrent callers share one refresh", async () => {
    let calls = 0;
    const task = async () => {
      calls += 1;
      await new Promise((resolve) => setTimeout(resolve, 10));
      return "fresh";
    };

    const results = await Promise.all([withRefreshLock(task), withRefreshLock(task), withRefreshLock(task)]);

    expect(results).toEqual(["fresh", "fresh", "fresh"]);
    expect(calls).toBe(1);
  });

  test("a failed refresh releases the lock for the next attempt", async () => {
    await expect(withRefreshLock(async () => Promise.reject(new Error("offline")))).rejects.toThrow("offline");
    await expect(withRefreshLock(async () => "ok")).resolves.toBe("ok");
  });
});

test("bearerToken reads the token from an Authorization header", () => {
  expect(bearerToken("Bearer abc")).toBe("abc");
  expect(bearerToken(undefined)).toBeNull();
  expect(bearerToken("Device xyz")).toBeNull();
});
