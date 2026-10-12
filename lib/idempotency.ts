/**
 * Idempotency keys for a desk that decides many rows (approve / reject / confirm a queued request).
 *
 * One key per *attempt at one change*: an attempt is the action plus its payload (row id, version,
 * reason, …) without the key itself. Retrying the same attempt after a failure reuses its key, so a
 * request that did land but lost its response can't apply twice; editing the payload (a different
 * rejection reason) is a new attempt with a new key, because the backend refuses a key replayed with
 * a different body. `settle` forgets an attempt once it has succeeded.
 */
export interface IAttemptKeys {
  /** The key for this attempt — the same one until `settle` is called for it. */
  keyFor: (action: string, payload: object) => string;
  /** Forgets the attempt, so the next one gets a fresh key. */
  settle: (action: string, payload: object) => void;
}

/** Stable JSON: object keys sorted, so `{ a, b }` and `{ b, a }` are one attempt. */
function stableStringify(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, entry]) => entry !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${entries.map(([key, entry]) => `${JSON.stringify(key)}:${stableStringify(entry)}`).join(",")}}`;
  }
  return JSON.stringify(value) ?? "null";
}

/** Creates an attempt-key store; `generate` defaults to `crypto.randomUUID`. */
export function createAttemptKeys(generate: () => string = () => crypto.randomUUID()): IAttemptKeys {
  const keys = new Map<string, string>();
  const attemptId = (action: string, payload: object) => `${action}:${stableStringify(payload)}`;
  return {
    keyFor: (action, payload) => {
      const id = attemptId(action, payload);
      let key = keys.get(id);
      if (!key) {
        key = generate();
        keys.set(id, key);
      }
      return key;
    },
    settle: (action, payload) => {
      keys.delete(attemptId(action, payload));
    },
  };
}
