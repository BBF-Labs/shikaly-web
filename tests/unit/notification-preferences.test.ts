import { expect, test } from "@playwright/test";

import {
  buildPreferenceRows,
  buildPreferenceUpdates,
  setRowMinAmount,
  summarizeSmsUsage,
  toggleRowChannel,
} from "@/lib";
import type { INotificationPreference } from "@/interface";

const api: INotificationPreference[] = [
  {
    notification_type: "pos.sale_completed",
    label: "Every sale",
    description: "Tell me when a sale is completed.",
    allowed_channels: ["in_app", "sms", "email"],
    default_channels: ["in_app"],
    channels: ["in_app", "push"],
    options: { min_amount_minor: 5000 },
  },
  {
    notification_type: "iam.pin_locked",
    allowed_channels: ["in_app", "sms"],
    default_channels: ["in_app", "sms"],
    channels: ["sms", "in_app"],
  },
];

test.describe("notification preference rows", () => {
  test("builds rows from the API with only allowed channels and opt-in markers", () => {
    const rows = buildPreferenceRows(api);
    expect(rows[0].label).toBe("Every sale");
    expect(rows[0].allowedChannels).toEqual(["in_app", "sms", "email"]);
    expect(rows[0].channels).toEqual(["in_app"]);
    expect(rows[0].optInChannels).toEqual(["sms", "email"]);
    expect(rows[0].hasMinAmount).toBe(true);
    expect(rows[0].minAmountMinor).toBe(5000);
    expect(rows[1].label).toBe("Iam pin locked");
    expect(rows[1].optInChannels).toEqual([]);
    expect(rows[1].hasMinAmount).toBe(false);
  });

  test("works against the current backend that sends only channels", () => {
    const rows = buildPreferenceRows([{ notification_type: "inventory.low_stock", channels: ["in_app"] }]);
    expect(rows[0].allowedChannels).toEqual(["in_app", "sms", "email", "push"]);
    expect(rows[0].channels).toEqual(["in_app"]);
  });

  test("toggles only allowed channels and keeps a stable order", () => {
    const rows = buildPreferenceRows(api);
    const toggled = toggleRowChannel(rows, "pos.sale_completed", "email");
    expect(toggled[0].channels).toEqual(["in_app", "email"]);
    expect(toggleRowChannel(toggled, "pos.sale_completed", "email")[0].channels).toEqual(["in_app"]);
    expect(toggleRowChannel(rows, "pos.sale_completed", "push")[0].channels).toEqual(["in_app"]);
  });

  test("update payload carries options only for rows that advertise them", () => {
    const rows = setRowMinAmount(buildPreferenceRows(api), "pos.sale_completed", 20000);
    expect(buildPreferenceUpdates(rows)).toEqual([
      { notification_type: "pos.sale_completed", channels: ["in_app"], options: { min_amount_minor: 20000 } },
      { notification_type: "iam.pin_locked", channels: ["in_app", "sms"] },
    ]);
  });
});

test.describe("sms usage summary", () => {
  test("labels usage and picks a tone near the cap", () => {
    expect(summarizeSmsUsage(undefined)).toBeNull();
    const ok = summarizeSmsUsage({ used: 42, cap: 100, percent: 42, period_start: null, period_end: null });
    expect(ok?.label).toBe("42 of 100 this month");
    expect(ok?.tone).toBe("ok");
    expect(summarizeSmsUsage({ used: 85, cap: 100, percent: 85, period_start: null, period_end: null })?.tone).toBe("warning");
    expect(summarizeSmsUsage({ used: 100, cap: 100, percent: 100, period_start: null, period_end: null })?.tone).toBe("full");
  });

  test("derives the percent when missing and handles no cap", () => {
    expect(summarizeSmsUsage({ used: 10, cap: 40, percent: null, period_start: null, period_end: null })?.percent).toBe(25);
    const uncapped = summarizeSmsUsage({ used: 7, cap: null, percent: null, period_start: null, period_end: null });
    expect(uncapped?.label).toBe("7 sent this month");
    expect(uncapped?.tone).toBe("ok");
  });
});
