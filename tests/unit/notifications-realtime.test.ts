import { expect, test } from "@playwright/test";

import type { INotification, INotificationBroadcast } from "@/interface";
import {
  bumpUnreadCount,
  createSeenTracker,
  deviceChannelName,
  NOTIFICATION_POLL_INTERVAL_MS,
  notificationInvalidationKeys,
  notificationPollInterval,
  parseNotificationBroadcast,
  parsePaymentUpdateBroadcast,
  queryKeys,
  realtimeChannelNames,
  realtimeToastDuration,
  shouldResolveRealtimeScope,
  toNotificationItem,
  toRealtimeToast,
} from "@/lib";

const EVENT: INotificationBroadcast = {
  id: "n-1",
  type: "inventory.low_stock",
  title: "Low stock",
  body: "Milo 400g is running low at Osu Branch.",
  severity: "warning",
  data: { product_id: "p-1" },
  created_at: "2026-10-20T10:00:00Z",
};

test.describe("realtime channel names", () => {
  test("subscribes to user, business and branch channels", () => {
    expect(realtimeChannelNames({ userId: "u1", businessId: "b1", branchId: "br1" })).toEqual([
      "user.u1",
      "business.b1",
      "business.b1.branch.br1",
    ]);
  });

  test("skips the branch channel for all-branches or unresolved scope", () => {
    expect(realtimeChannelNames({ userId: "u1", businessId: "b1", branchId: "all" })).toEqual(["user.u1", "business.b1"]);
    expect(realtimeChannelNames({ userId: "u1", businessId: "b1", branchId: "" })).toEqual(["user.u1", "business.b1"]);
  });

  test("returns nothing until the user and business are known", () => {
    expect(realtimeChannelNames({ userId: null, businessId: null, branchId: "br1" })).toEqual([]);
    expect(realtimeChannelNames({ userId: "u1", businessId: null, branchId: null })).toEqual(["user.u1"]);
  });

  test("names the device channel", () => {
    expect(deviceChannelName("d1")).toBe("device.d1");
  });
});

test.describe("notification broadcast mapping", () => {
  test("parses a well-formed payload and defaults unknown severity to info", () => {
    expect(parseNotificationBroadcast(EVENT)).toEqual(EVENT);
    expect(parseNotificationBroadcast({ ...EVENT, severity: "loud" })?.severity).toBe("info");
  });

  test("rejects payloads without an id or title", () => {
    expect(parseNotificationBroadcast(null)).toBeNull();
    expect(parseNotificationBroadcast({ ...EVENT, id: "" })).toBeNull();
    expect(parseNotificationBroadcast({ title: "x" })).toBeNull();
  });

  test("maps severity to a toast kind with human-readable text only", () => {
    expect(toRealtimeToast(EVENT)).toEqual({ kind: "warning", title: "Low stock", description: EVENT.body });
    expect(toRealtimeToast({ ...EVENT, severity: "critical" }).kind).toBe("error");
    expect(toRealtimeToast({ ...EVENT, severity: "success" }).kind).toBe("success");
    expect(toRealtimeToast({ ...EVENT, severity: "info" }).kind).toBe("info");
    expect(toRealtimeToast({ ...EVENT, title: "" }).title).toBe("Notification");
  });

  test("keeps critical toasts up longer than the default", () => {
    expect(realtimeToastDuration({ ...EVENT, severity: "critical" })).toBeGreaterThan(5000);
    expect(realtimeToastDuration(EVENT)).toBeUndefined();
  });

  test("bumps the unread count from nothing or from a cached value", () => {
    expect(bumpUnreadCount(undefined)).toEqual({ count: 1 });
    expect(bumpUnreadCount({ count: 4 })).toEqual({ count: 5 });
  });

  test("invalidates every notifications query", () => {
    expect(notificationInvalidationKeys()).toEqual([queryKeys.notifications.all]);
  });

  test("ignores a notification id it has already shown", () => {
    const seen = createSeenTracker(2);
    expect(seen.isNew("a")).toBe(true);
    expect(seen.isNew("a")).toBe(false);
    expect(seen.isNew("b")).toBe(true);
    expect(seen.isNew("c")).toBe(true);
    expect(seen.isNew("a")).toBe(true);
  });
});

test.describe("polling versus socket", () => {
  test("polls only while the socket is not connected", () => {
    expect(notificationPollInterval("connected")).toBe(false);
    expect(notificationPollInterval("disconnected")).toBe(NOTIFICATION_POLL_INTERVAL_MS);
    expect(notificationPollInterval("connecting")).toBe(NOTIFICATION_POLL_INTERVAL_MS);
    expect(notificationPollInterval("disabled")).toBe(NOTIFICATION_POLL_INTERVAL_MS);
  });
});

test.describe("payment update broadcast", () => {
  const UPDATE = { transaction_id: "t1", order_id: "o1", status: "succeeded", amount_minor: 1250, currency: "GHS" };

  test("parses a valid update", () => {
    expect(parsePaymentUpdateBroadcast(UPDATE)).toEqual(UPDATE);
  });

  test("rejects an unknown status or missing amount", () => {
    expect(parsePaymentUpdateBroadcast({ ...UPDATE, status: "refunded" })).toBeNull();
    expect(parsePaymentUpdateBroadcast({ ...UPDATE, amount_minor: "12" })).toBeNull();
  });
});

test.describe("notification list rows", () => {
  const NOTIFICATION: INotification = {
    id: "n-2",
    business_id: "b1",
    type: "pos.sale",
    severity: "success",
    title: "Sale completed",
    body: "GH₵ 12.50 at Till 1",
    created_at: "2026-10-20T10:00:00Z",
    read_at: null,
  };

  test("maps a sale to a sales row with a success tone", () => {
    const item = toNotificationItem(NOTIFICATION, () => "10:00");
    expect(item).toMatchObject({ category: "sales", badge: "Sales", badgeTone: "ok", read: false, timestamp: "10:00" });
  });

  test("marks read rows and treats critical as a warning tone", () => {
    const item = toNotificationItem(
      { ...NOTIFICATION, type: "inventory.low_stock", severity: "critical", read_at: "2026-10-20T11:00:00Z" },
      () => "",
    );
    expect(item).toMatchObject({ category: "inventory", badgeTone: "warn", read: true });
  });
});

test.describe("realtime scope gate", () => {
  test("waits for hydration, a token and a resolved business", () => {
    expect(shouldResolveRealtimeScope(false, "t", "b-1")).toBe(false);
    expect(shouldResolveRealtimeScope(true, null, "b-1")).toBe(false);
    expect(shouldResolveRealtimeScope(true, "t", "")).toBe(false);
    expect(shouldResolveRealtimeScope(true, "t", "b-1")).toBe(true);
  });
});
