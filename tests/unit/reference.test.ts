import { expect, test } from "@playwright/test";

import { CATEGORY_ICON_MAP } from "@/components/auth/store-setup/constants";
import { queryKeys, REFERENCE_ENDPOINTS } from "@/lib";

test.describe("reference data query keys and endpoints", () => {
  test("REFERENCE_ENDPOINTS has all canonical reference paths", () => {
    expect(REFERENCE_ENDPOINTS.countries).toBe("/v1/reference/countries");
    expect(REFERENCE_ENDPOINTS.currencies).toBe("/v1/reference/currencies");
    expect(REFERENCE_ENDPOINTS.regions).toBe("/v1/reference/regions");
    expect(REFERENCE_ENDPOINTS.geoDetect).toBe("/v1/reference/geo/detect");
    expect(REFERENCE_ENDPOINTS.categories).toBe("/v1/reference/categories");
    expect(REFERENCE_ENDPOINTS.paymentProviders).toBe("/v1/reference/payment-providers");
    expect(REFERENCE_ENDPOINTS.paymentModes).toBe("/v1/reference/payment-modes");
  });

  test("queryKeys.reference constructs stable cache keys", () => {
    expect(queryKeys.reference.all).toEqual(["reference"]);
    expect(queryKeys.reference.countries()).toEqual(["reference", "countries"]);
    expect(queryKeys.reference.currencies()).toEqual(["reference", "currencies"]);
    expect(queryKeys.reference.regions("GH")).toEqual(["reference", "regions", "GH"]);
    expect(queryKeys.reference.geo()).toEqual(["reference", "geo"]);
    expect(queryKeys.reference.categories()).toEqual(["reference", "categories"]);
    expect(queryKeys.reference.paymentModes()).toEqual(["reference", "payment-modes"]);
    expect(queryKeys.reference.paymentProviders()).toEqual(["reference", "payment-providers", "all"]);
    expect(queryKeys.reference.paymentProviders("GH")).toEqual(["reference", "payment-providers", "GH"]);
  });

  test("CATEGORY_ICON_MAP resolves icon components for standard slugs", () => {
    expect(CATEGORY_ICON_MAP.supermarket).toBeDefined();
    expect(CATEGORY_ICON_MAP.pharmacy).toBeDefined();
    expect(CATEGORY_ICON_MAP.fashion).toBeDefined();
    expect(CATEGORY_ICON_MAP.electronics).toBeDefined();
    expect(CATEGORY_ICON_MAP.food).toBeDefined();
    expect(CATEGORY_ICON_MAP.general).toBeDefined();
  });
});
