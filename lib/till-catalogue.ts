import type { IPosProduct, ITillProduct } from "@/interface";

import { tillProductToPosProduct } from "./till-bootstrap";

export interface ILocalFirstCatalogueSource {
  readLocal: () => Promise<ITillProduct[]>;
  pullChanges: () => Promise<unknown>;
  online: boolean;
}

// The till's catalogue is whatever IndexedDB holds. Online, it first pulls the server's changes into
// IndexedDB; a failed pull (offline, timeout, 5xx) still answers from IndexedDB, and only an empty
// local catalogue surfaces the error.
export async function loadLocalFirstCatalogue({
  readLocal,
  pullChanges,
  online,
}: ILocalFirstCatalogueSource): Promise<IPosProduct[]> {
  let pullError: unknown = null;
  if (online) {
    try {
      await pullChanges();
    } catch (error) {
      pullError = error;
    }
  }
  const products = await readLocal();
  if (products.length === 0 && pullError) throw pullError;
  return products.map(tillProductToPosProduct);
}
