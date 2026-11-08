import type { IPage, IPaginationMeta } from "@/interface";

/**
 * Walks an API envelope's `.data` until an array turns up (optionally
 * checking a named field at each level first) — shared by every list reader
 * whose real response shape may wrap arrays within an `IApiEnvelope` or pagination block.
 */
/** Unwraps one `IApiEnvelope.data` value for single-resource reads. */
export function unwrapData<T>(payload: unknown): T {
  if (typeof payload === "object" && payload !== null && "data" in payload) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

export function unwrapArray<T>(payload: unknown, arrayKey?: string): T[] {
  let candidate = payload;
  for (let depth = 0; depth < 3; depth += 1) {
    if (Array.isArray(candidate)) return candidate;
    if (typeof candidate !== "object" || candidate === null) break;
    const record = candidate as Record<string, unknown>;
    if (arrayKey && Array.isArray(record[arrayKey])) {
      return record[arrayKey] as T[];
    }
    if (Array.isArray(record.items)) {
      return record.items as T[];
    }
    if (Array.isArray(record.rows)) {
      return record.rows as T[];
    }
    if (Array.isArray(record.data)) {
      return record.data as T[];
    }
    if (Array.isArray(record.locations)) {
      return record.locations as T[];
    }
    if (!("data" in candidate)) {
      for (const key of Object.keys(record)) {
        if (Array.isArray(record[key])) {
          return record[key] as T[];
        }
      }
      break;
    }
    candidate = record.data;
  }
  if (payload !== undefined) {
    console.warn("[unwrapArray] no array found in payload", payload);
  }
  return [];
}

/** Finds a Laravel paginator's `meta` at the same `.data` depths `unwrapArray` walks. */
function findPaginationMeta(payload: unknown): Partial<IPaginationMeta> | undefined {
  let candidate = payload;
  for (let depth = 0; depth < 3; depth += 1) {
    if (typeof candidate !== "object" || candidate === null) return undefined;
    const record = candidate as Record<string, unknown>;
    const meta = record.meta;
    if (typeof meta === "object" && meta !== null) return meta as Partial<IPaginationMeta>;
    const pagination = record.pagination;
    if (typeof pagination === "object" && pagination !== null) {
      return pagination as Partial<IPaginationMeta>;
    }
    if (typeof record.total === "number" || typeof record.last_page === "number") {
      return record as Partial<IPaginationMeta>;
    }
    candidate = record.data;
  }
  return undefined;
}

/** Unwraps one page of a paginated list: its rows plus the paginator's totals. */
export function unwrapPage<T>(payload: unknown, arrayKey?: string): IPage<T> {
  const items = unwrapArray<T>(payload, arrayKey);
  const meta = findPaginationMeta(payload);
  return { items, total: meta?.total ?? items.length, pageCount: meta?.last_page ?? 1 };
}

/**
 * Reads every page of a paginated list and flattens it, for views that need the whole set (a
 * lookup by id where the backend has no show endpoint, counts the backend doesn't aggregate).
 * Prefer a server-filtered page (`useTableUrlState`'s `param` fields) for a table.
 */
export async function fetchAllPages<T>(
  fetchPage: (page: number) => Promise<IPage<T>>,
): Promise<T[]> {
  const items: T[] = [];
  for (let page = 1, pageCount = 1; page <= pageCount; page += 1) {
    const result = await fetchPage(page);
    items.push(...result.items);
    pageCount = result.pageCount;
  }
  return items;
}
