import { expect, test } from "@playwright/test";

import {
  describeRequestError,
  getErrorMessage,
  getFieldErrors,
  isForbiddenError,
  isTechnicalMessage,
  mapLoginError,
} from "@/lib/errors";

/** Builds a fake axios-shaped error the way `mapLoginError` expects to read it. */
function axiosError(
  status: number,
  data: { message?: string; recovery_hint?: string | null } = {},
) {
  return { response: { status, data } };
}

test.describe("getErrorMessage", () => {
  test("returns the backend message when present", () => {
    const error = { response: { data: { message: "Invalid credentials" } } };
    expect(getErrorMessage(error, "fallback")).toBe("Invalid credentials");
  });

  test("returns the fallback when the response has no message", () => {
    const error = { response: { data: {} } };
    expect(getErrorMessage(error, "fallback")).toBe("fallback");
  });

  test("returns the fallback when there is no response at all", () => {
    expect(getErrorMessage(new Error("network down"), "fallback")).toBe(
      "fallback",
    );
  });

  test("returns the fallback for a non-object error", () => {
    expect(getErrorMessage("just a string", "fallback")).toBe("fallback");
    expect(getErrorMessage(null, "fallback")).toBe("fallback");
  });
});

test.describe("getFieldErrors", () => {
  test("returns the backend's per-field errors when present", () => {
    const error = {
      response: {
        data: {
          message: "The given data was invalid.",
          field_errors: { otp: ["The otp field is required."] },
        },
      },
    };
    expect(getFieldErrors(error)).toEqual({
      otp: ["The otp field is required."],
    });
  });

  test("returns undefined when there is no errors object", () => {
    const error = { response: { data: { message: "Something went wrong" } } };
    expect(getFieldErrors(error)).toBeUndefined();
  });

  test("returns undefined when there is no response at all", () => {
    expect(getFieldErrors(new Error("network down"))).toBeUndefined();
  });

  test("returns undefined for a non-object error", () => {
    expect(getFieldErrors("just a string")).toBeUndefined();
    expect(getFieldErrors(null)).toBeUndefined();
  });
});

test.describe("mapLoginError", () => {
  test("maps no response at all to serviceUnavailable", () => {
    const result = mapLoginError(new Error("network down"));
    expect(result.status).toBe("serviceUnavailable");
    expect(result.title).toBe("Sign-in temporarily unavailable");
    // Second message line is a client-generated support reference — just
    // check it's present in the expected "Reference INC-XXXX" shape.
    expect(result.messages[1]).toMatch(/^Reference INC-/);
  });

  test("maps 423 (locked) to the locked state", () => {
    const result = mapLoginError(axiosError(423));
    expect(result.status).toBe("locked");
    expect(result.title).toBe("Account locked");
  });

  test("maps 429 (too many attempts) to the locked state", () => {
    const result = mapLoginError(axiosError(429));
    expect(result.status).toBe("locked");
  });

  test("prefers the backend's recovery_hint for a locked account", () => {
    const result = mapLoginError(
      axiosError(423, { recovery_hint: "Unlocks in 3 minutes." }),
    );
    expect(result.messages).toEqual(["Unlocks in 3 minutes."]);
  });

  test("maps a 5xx status to serviceUnavailable", () => {
    const result = mapLoginError(axiosError(503, { message: "Down for maintenance." }));
    expect(result.status).toBe("serviceUnavailable");
    expect(result.messages[0]).toBe("Down for maintenance.");
  });

  test("maps any other status (e.g. 401) to invalid", () => {
    const result = mapLoginError(
      axiosError(401, { message: "Invalid email or password." }),
    );
    expect(result.status).toBe("invalid");
    expect(result.title).toBe("We could not sign you in");
    expect(result.messages).toEqual(["Invalid email or password."]);
  });

  test("falls back to a generic message when invalid and the backend sent none", () => {
    const result = mapLoginError(axiosError(401));
    expect(result.messages).toEqual(["Email or password is incorrect."]);
  });

  test("prefers recovery_hint over the backend message when both are present", () => {
    const result = mapLoginError(
      axiosError(401, {
        message: "Invalid credentials.",
        recovery_hint: "2 attempts remaining before lockout.",
      }),
    );
    expect(result.messages).toEqual(["2 attempts remaining before lockout."]);
  });
});

test.describe("describeRequestError", () => {
  test("a request that never got a response reads as a connection problem", () => {
    expect(describeRequestError(new Error("Network Error"))).toContain("couldn't reach the server");
  });

  test("a 5xx prefers the backend message, else says to try again", () => {
    expect(describeRequestError(axiosError(500, { message: "Database unavailable" }))).toBe(
      "Database unavailable",
    );
    expect(describeRequestError(axiosError(503))).toContain("Try again in a minute");
  });

  test("a 403 reads as a permission problem", () => {
    expect(describeRequestError(axiosError(403))).toBe("You don't have permission to do this.");
  });

  test("a rejected request prefers the recovery hint, then the message, then a generic prompt", () => {
    expect(
      describeRequestError(axiosError(422, { message: "Invalid", recovery_hint: "Check the plot number." })),
    ).toBe("Check the plot number.");
    expect(describeRequestError(axiosError(422, { message: "Invalid" }))).toBe("Invalid");
    expect(describeRequestError(axiosError(422))).toContain("Check the details and try again");
  });
});

test.describe("isForbiddenError", () => {
  test("is true only for an HTTP 403 response", () => {
    expect(isForbiddenError({ response: { status: 403 } })).toBe(true);
    expect(isForbiddenError({ response: { status: 401 } })).toBe(false);
    expect(isForbiddenError({ response: { status: 500 } })).toBe(false);
    expect(isForbiddenError(new Error("network"))).toBe(false);
    expect(isForbiddenError(undefined)).toBe(false);
  });
});

test.describe("technical messages never reach users", () => {
  test("stack traces, SQL, class names and status lines are recognised as technical", () => {
    expect(isTechnicalMessage("SQLSTATE[08006] connection failed")).toBe(true);
    expect(isTechnicalMessage("App\\Modules\\Pos\\Exception: nope")).toBe(true);
    expect(isTechnicalMessage("Request failed with status code 500")).toBe(true);
    expect(isTechnicalMessage("{\"message\":\"x\"}")).toBe(true);
    expect(isTechnicalMessage("That PIN did not work.")).toBe(false);
  });

  test("a technical backend message is replaced by plain copy", () => {
    const technical = axiosError(500, { message: "SQLSTATE[HY000]: General error" });
    expect(describeRequestError(technical)).toContain("Try again in a minute");
    expect(getErrorMessage({ response: { data: { message: "Request failed with status code 500" } } }, "Could not save.")).toBe("Could not save.");
    expect(describeRequestError(axiosError(422, { message: "Validation failed for [sale]" }))).toContain("Check the details");
  });
});
