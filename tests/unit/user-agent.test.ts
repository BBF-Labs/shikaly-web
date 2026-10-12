import { expect, test } from "@playwright/test";

import { UNKNOWN_DEVICE_LABEL, userAgentLabel } from "@/lib/user-agent";

const AGENTS = {
  chromeMac:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36",
  safariIphone:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1",
  edgeWindows:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36 Edg/129.0.0.0",
  firefoxLinux: "Mozilla/5.0 (X11; Linux x86_64; rv:130.0) Gecko/20100101 Firefox/130.0",
  chromeAndroid:
    "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Mobile Safari/537.36",
  safariMac:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_6) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Safari/605.1.15",
  operaWindows:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36 OPR/114.0.0.0",
};

test.describe("userAgentLabel", () => {
  test("names the browser and OS", () => {
    expect(userAgentLabel(AGENTS.chromeMac)).toBe("Chrome on macOS");
    expect(userAgentLabel(AGENTS.safariIphone)).toBe("Safari on iOS");
    expect(userAgentLabel(AGENTS.firefoxLinux)).toBe("Firefox on Linux");
    expect(userAgentLabel(AGENTS.chromeAndroid)).toBe("Chrome on Android");
    expect(userAgentLabel(AGENTS.safariMac)).toBe("Safari on macOS");
  });

  test("tells Edge and Opera apart from the Chrome they claim to be", () => {
    expect(userAgentLabel(AGENTS.edgeWindows)).toBe("Edge on Windows");
    expect(userAgentLabel(AGENTS.operaWindows)).toBe("Opera on Windows");
  });

  test("falls back to the client's own name for a non-browser agent", () => {
    expect(userAgentLabel("okhttp/4.12.0")).toBe("okhttp");
    expect(userAgentLabel("curl/8.4.0")).toBe("curl");
  });

  test("says so when there's no user agent", () => {
    expect(userAgentLabel(null)).toBe(UNKNOWN_DEVICE_LABEL);
    expect(userAgentLabel(undefined)).toBe(UNKNOWN_DEVICE_LABEL);
    expect(userAgentLabel("   ")).toBe(UNKNOWN_DEVICE_LABEL);
  });
});
