import type { PersistedClient, Persister } from "@tanstack/react-query-persist-client";
import { openDB, type DBSchema, type IDBPDatabase } from "idb";

import type {
  IOfflinePinVerifier,
  IOutboxEntry,
  IPosSale,
  ITillIdentity,
  ITillProduct,
  ITillStoredSection,
  TTillSection,
} from "@/interface";

export const TILL_DB_NAME = "shikaly-till";
export const TILL_DB_VERSION = 2;

export type TTillMetaKey = "identity" | "changes_cursor" | "last_sync_at" | "last_online_at" | "query_cache";

interface ITillMetaValues {
  identity: ITillIdentity;
  changes_cursor: string;
  last_sync_at: string;
  last_online_at: string;
  query_cache: PersistedClient;
}

interface ITillDb extends DBSchema {
  meta: { key: TTillMetaKey; value: ITillMetaValues[TTillMetaKey] };
  sections: { key: TTillSection; value: ITillStoredSection };
  products: { key: string; value: ITillProduct };
  outbox: { key: string; value: IOutboxEntry; indexes: { queuedAt: string } };
  receipts: { key: string; value: IPosSale };
  pin_verifiers: { key: string; value: IOfflinePinVerifier };
}

let dbPromise: Promise<IDBPDatabase<ITillDb>> | null = null;

export function isTillDbAvailable(): boolean {
  return typeof indexedDB !== "undefined";
}

export function openTillDb(): Promise<IDBPDatabase<ITillDb>> {
  if (!dbPromise) {
    dbPromise = openDB<ITillDb>(TILL_DB_NAME, TILL_DB_VERSION, {
      upgrade(db, oldVersion) {
        if (oldVersion < 1) {
          db.createObjectStore("meta");
          db.createObjectStore("sections", { keyPath: "section" });
          db.createObjectStore("products", { keyPath: "id" });
          const outbox = db.createObjectStore("outbox", { keyPath: "operationId" });
          outbox.createIndex("queuedAt", "queuedAt");
          db.createObjectStore("receipts", { keyPath: "receipt_number" });
        }
        if (oldVersion < 2) db.createObjectStore("pin_verifiers", { keyPath: "phone" });
      },
      blocking() {
        void dbPromise?.then((db) => db.close());
        dbPromise = null;
      },
    });
    dbPromise.catch(() => {
      dbPromise = null;
    });
  }
  return dbPromise;
}

export async function getTillMeta<K extends TTillMetaKey>(key: K): Promise<ITillMetaValues[K] | null> {
  const db = await openTillDb();
  return ((await db.get("meta", key)) as ITillMetaValues[K] | undefined) ?? null;
}

export async function setTillMeta<K extends TTillMetaKey>(key: K, value: ITillMetaValues[K]): Promise<void> {
  const db = await openTillDb();
  await db.put("meta", value, key);
}

export async function deleteTillMeta(key: TTillMetaKey): Promise<void> {
  const db = await openTillDb();
  await db.delete("meta", key);
}

export function getTillIdentity(): Promise<ITillIdentity | null> {
  return getTillMeta("identity");
}

export function saveTillIdentity(identity: ITillIdentity): Promise<void> {
  return setTillMeta("identity", identity);
}

export async function saveTillSection(section: ITillStoredSection): Promise<void> {
  const db = await openTillDb();
  await db.put("sections", section);
}

export async function getTillSection(section: TTillSection): Promise<ITillStoredSection | null> {
  const db = await openTillDb();
  return (await db.get("sections", section)) ?? null;
}

export async function listTillSections(): Promise<ITillStoredSection[]> {
  const db = await openTillDb();
  return db.getAll("sections");
}

export async function clearTillProducts(): Promise<void> {
  const db = await openTillDb();
  await db.clear("products");
}

export async function putTillProducts(products: readonly ITillProduct[]): Promise<void> {
  const db = await openTillDb();
  const tx = db.transaction("products", "readwrite");
  await Promise.all([...products.map((product) => tx.store.put(product)), tx.done]);
}

export async function listTillProducts(): Promise<ITillProduct[]> {
  const db = await openTillDb();
  return db.getAll("products");
}

export async function listOutbox(): Promise<IOutboxEntry[]> {
  const db = await openTillDb();
  return db.getAllFromIndex("outbox", "queuedAt");
}

export async function putOutboxEntry(entry: IOutboxEntry): Promise<void> {
  const db = await openTillDb();
  await db.put("outbox", entry);
}

export async function replaceOutbox(entries: readonly IOutboxEntry[]): Promise<void> {
  const db = await openTillDb();
  const tx = db.transaction("outbox", "readwrite");
  await tx.store.clear();
  await Promise.all([...entries.map((entry) => tx.store.put(entry)), tx.done]);
}

export async function deleteOutboxEntry(operationId: string): Promise<void> {
  const db = await openTillDb();
  await db.delete("outbox", operationId);
}

export async function saveTillReceipt(sale: IPosSale): Promise<void> {
  if (!sale.receipt_number) return;
  const db = await openTillDb();
  await db.put("receipts", sale);
}

export async function findTillReceipt(receiptNumber: string): Promise<IPosSale | null> {
  const needle = receiptNumber.trim();
  if (!needle) return null;
  const db = await openTillDb();
  const exact = await db.get("receipts", needle);
  if (exact) return exact;
  const lower = needle.toLowerCase();
  const all = await db.getAll("receipts");
  return all.find((sale) => sale.receipt_number.toLowerCase() === lower) ?? null;
}

export async function saveOfflinePinVerifier(verifier: IOfflinePinVerifier): Promise<void> {
  const db = await openTillDb();
  await db.put("pin_verifiers", verifier);
}

export async function getOfflinePinVerifier(phone: string): Promise<IOfflinePinVerifier | null> {
  const db = await openTillDb();
  return (await db.get("pin_verifiers", phone)) ?? null;
}

export async function wipeTillDb(): Promise<void> {
  const db = await openTillDb();
  const tx = db.transaction(["meta", "sections", "products", "outbox", "receipts", "pin_verifiers"], "readwrite");
  await Promise.all([
    tx.objectStore("meta").clear(),
    tx.objectStore("sections").clear(),
    tx.objectStore("products").clear(),
    tx.objectStore("outbox").clear(),
    tx.objectStore("receipts").clear(),
    tx.objectStore("pin_verifiers").clear(),
    tx.done,
  ]);
}

export function createQueryCachePersister(): Persister {
  return {
    persistClient: async (client) => {
      if (!isTillDbAvailable()) return;
      await setTillMeta("query_cache", client);
    },
    restoreClient: async () => {
      if (!isTillDbAvailable()) return undefined;
      return (await getTillMeta("query_cache")) ?? undefined;
    },
    removeClient: async () => {
      if (!isTillDbAvailable()) return;
      await deleteTillMeta("query_cache");
    },
  };
}
