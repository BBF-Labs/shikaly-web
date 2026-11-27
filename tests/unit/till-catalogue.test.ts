import { expect, test } from "@playwright/test";

import type { ITillProduct } from "@/interface";
import { apiHealthUrl, loadLocalFirstCatalogue } from "@/lib";

function product(id: string, name: string): ITillProduct {
  return {
    id,
    name,
    description: null,
    unit: null,
    category_id: null,
    category: null,
    options: [],
    tracks_batches: false,
    prescription_class: "none",
    is_returnable: true,
    return_window_days: null,
    image_url: null,
    variants: [
      {
        id: `${id}-v`,
        label: null,
        display_name: null,
        option_values: {},
        sku: null,
        barcode: null,
        is_default: true,
        price_minor: 500,
        currency: "GHS",
        low_stock_threshold: null,
        image_url: null,
        stock_quantity: 3,
      },
    ],
  };
}

const networkError = Object.assign(new Error("Network Error"), { code: "ERR_NETWORK" });

test.describe("loadLocalFirstCatalogue", () => {
  test("offline, answers from IndexedDB without touching the network", async () => {
    let pulled = false;
    const result = await loadLocalFirstCatalogue({
      readLocal: async () => [product("p1", "Rice")],
      pullChanges: async () => {
        pulled = true;
      },
      online: false,
    });
    expect(pulled).toBe(false);
    expect(result.map((item) => item.name)).toEqual(["Rice"]);
  });

  test("online, pulls changes first and returns the merged local list", async () => {
    const store = [product("p1", "Rice")];
    const result = await loadLocalFirstCatalogue({
      readLocal: async () => store,
      pullChanges: async () => {
        store.push(product("p2", "Beans"));
      },
      online: true,
    });
    expect(result.map((item) => item.name)).toEqual(["Rice", "Beans"]);
  });

  test("a failed pull still answers from IndexedDB", async () => {
    const result = await loadLocalFirstCatalogue({
      readLocal: async () => [product("p1", "Rice")],
      pullChanges: async () => Promise.reject(networkError),
      online: true,
    });
    expect(result).toHaveLength(1);
  });

  test("a failed pull with nothing stored surfaces the error", async () => {
    await expect(
      loadLocalFirstCatalogue({
        readLocal: async () => [],
        pullChanges: async () => Promise.reject(networkError),
        online: true,
      }),
    ).rejects.toBe(networkError);
  });
});

test("apiHealthUrl points at the API origin's health route", () => {
  expect(apiHealthUrl("https://api.example.test/api")).toBe("https://api.example.test/up");
  expect(apiHealthUrl("http://localhost:8000/api/")).toBe("http://localhost:8000/up");
});
