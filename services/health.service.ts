import { apiHealthUrl } from "@/lib";
import { CONFIG } from "@/utils/config";

const HEALTH_TIMEOUT_MS = 5000;

// `GET /up` — resolves when the API answers at all. The health route sits outside `/api` and sends no
// CORS headers, so this one request uses an opaque `no-cors` fetch rather than the shared client:
// reachability is all it reports, and it carries no session.
export async function pingApiRequest(): Promise<boolean> {
  try {
    await fetch(apiHealthUrl(CONFIG.API_BASE_URL), {
      method: "GET",
      mode: "no-cors",
      cache: "no-store",
      signal: AbortSignal.timeout(HEALTH_TIMEOUT_MS),
    });
    return true;
  } catch {
    return false;
  }
}
