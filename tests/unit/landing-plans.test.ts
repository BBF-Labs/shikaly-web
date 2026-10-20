import { expect, test } from "@playwright/test";

import type { ISubscriptionPlan } from "@/interface";
import { selectLandingPlans } from "@/lib";

const plan = (code: string, tierRank: number, active = true): ISubscriptionPlan => ({
  id: `plan-${code}`,
  code,
  name: code,
  tier_rank: tierRank,
  billing_cycle: "monthly",
  active,
  branches_limit: 1,
  devices_limit: 1,
  grace_period_days: 7,
  features: [],
  entitlements: {},
  prices: [],
});

test.describe("selectLandingPlans", () => {
  test("is empty without plans", () => {
    expect(selectLandingPlans(undefined)).toEqual([]);
    expect(selectLandingPlans([])).toEqual([]);
  });

  test("features flex, growth and enterprise when the API has them", () => {
    const plans = [plan("scale", 4), plan("enterprise", 5), plan("starter", 2), plan("growth", 3), plan("flex", 1)];
    expect(selectLandingPlans(plans).map((p) => p.code)).toEqual(["flex", "growth", "enterprise"]);
  });

  test("falls back to the three lowest active tiers and skips inactive plans", () => {
    const plans = [plan("free", 0, false), plan("starter", 2), plan("flex", 1), plan("scale", 4), plan("custom", 9)];
    expect(selectLandingPlans(plans).map((p) => p.code)).toEqual(["flex", "starter", "scale"]);
  });
});
