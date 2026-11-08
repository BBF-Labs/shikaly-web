import axios from "axios";

import type { IRefreshTokenResponse } from "@/interface";
import {
  ALL_AUTH_ENDPOINTS,
  API_ERROR_CODES,
  AUTH_ENDPOINTS,
  currentDeviceToken,
  getErrorCode,
  handleTillRevoked,
  SYNC_ENDPOINTS,
  TILL_ENDPOINTS,
  UNAUTHENTICATED_ENDPOINTS,
  clearSessionQueries,
  handleAuthFailure,
  ROUTES,
  getItem,
  outboxAuthorization,
  STORAGE_KEYS,
  useAuthStore,
  useScopeStore,
} from "@/lib";
import { CONFIG } from "@/utils/config";

// axios already sets "Content-Type: application/json" on its own whenever
// the request body is a plain object (every request in this app), so
// there's no need to declare it as a default here.
const Axios = axios.create({
  baseURL: CONFIG.API_BASE_URL,
  timeout: 10000,
});

/** Endpoints that create a session or don't need one — no access token to attach. */
function isUnauthenticatedEndpoint(url?: string) {
  return (
    !!url &&
    UNAUTHENTICATED_ENDPOINTS.some((endpoint) => url.includes(endpoint))
  );
}

/** Any auth endpoint at all — these should never trigger a refresh-and-retry themselves. */
function isAuthEndpoint(url?: string) {
  return !!url && ALL_AUTH_ENDPOINTS.some((endpoint) => url.includes(endpoint));
}

function isTillDeviceEndpoint(url?: string) {
  return !!url && (url.includes(TILL_ENDPOINTS.base) || url.includes(SYNC_ENDPOINTS.operations));
}

Axios.interceptors.request.use(
  (requestConfig) => {
    // A paired till proves itself with its device token; the cashier's bearer (if any) still rides along below.
    const deviceToken = isTillDeviceEndpoint(requestConfig.url) ? currentDeviceToken() : null;
    if (deviceToken && !requestConfig.headers["X-Device-Token"]) {
      requestConfig.headers["X-Device-Token"] = deviceToken;
    }
    if (!isUnauthenticatedEndpoint(requestConfig.url)) {
      // The *access* token authorizes requests — not the refresh token.
      const token = getItem<string>(STORAGE_KEYS.ACCESS_TOKEN);
      // A till's outbox still flushes on its device token after the cashier signs out or locks the till.
      const { isAuthenticated, locked } = useAuthStore.getState();
      const authorization = requestConfig.url?.includes(SYNC_ENDPOINTS.operations)
        ? outboxAuthorization({ accessToken: token, isAuthenticated, locked })
        : token && `Bearer ${token}`;
      if (authorization) {
        requestConfig.headers.Authorization = authorization;
      }
      // The active tenant, chosen on /portal: the backend scopes Row-Level Security to it.
      const { businessId } = useScopeStore.getState();
      if (businessId) {
        requestConfig.headers["X-Business-ID"] = businessId;
      }
    }
    return requestConfig;
  },
  (error) => Promise.reject(error),
);

// Coalesces concurrent 401s into a single refresh call instead of firing one
// refresh request per failed request.
let refreshPromise: Promise<string | null> | null = null;

function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;

  const refreshToken = getItem<string>(STORAGE_KEYS.REFRESH_TOKEN);
  if (!refreshToken) return Promise.resolve(null);

  // Plain axios (not the `Axios` instance above) so a failed refresh can't
  // recurse back into this same response interceptor.
  refreshPromise = axios
    .post<IRefreshTokenResponse>(
      `${CONFIG.API_BASE_URL}${AUTH_ENDPOINTS.tokenRefresh}`,
      { refresh_token: refreshToken },
    )
    .then(({ data }) => {
      const tokens = data.data;
      if (!tokens?.access_token) return null;
      // Let the store persist both tokens the same way everywhere else in
      // the app does — no need to write to storage twice.
      useAuthStore.getState().setTokens(tokens);
      return tokens.access_token;
    })
    .catch(() => null)
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
}

Axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    // A revoked till wipes its local data and goes back to pairing, whatever it was doing.
    const errorCode = getErrorCode(error);
    const sentDeviceToken = !!error.config?.headers?.["X-Device-Token"];
    if (
      errorCode === API_ERROR_CODES.DEVICE_REVOKED ||
      (sentDeviceToken && errorCode === API_ERROR_CODES.DEVICE_TOKEN_INVALID)
    ) {
      void handleTillRevoked();
      return Promise.reject(error);
    }

    const originalRequest = error.config as
      | (typeof error.config & { _retry?: boolean })
      | undefined;

    const shouldAttemptRefresh =
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      // A device-token-only request has no session to refresh; its 401 is the till's, not a cashier's.
      !(sentDeviceToken && !originalRequest.headers?.Authorization) &&
      !isAuthEndpoint(originalRequest.url) &&
      // Public endpoints (the customer pay page) carry no session, so a 401 there must never refresh or bounce to sign-in.
      !isUnauthenticatedEndpoint(originalRequest.url) &&
      // An offline PIN sign-in has no session to refresh; the till hands over to an online sign-in itself.
      !useAuthStore.getState().offlineCashier;

    // `_retry` only lives on this one request config. A React Query retry builds a fresh config, so
    // a 401 that survives the refresh must never be retried by the query layer — `shouldRetryQuery`
    // (`lib/query-client.ts`) never retries a 4xx, which is what keeps this to one refresh per request.
    if (shouldAttemptRefresh) {
      originalRequest._retry = true;
      const newToken = await refreshAccessToken();

      if (newToken) {
        originalRequest.headers = {
          ...originalRequest.headers,
          Authorization: `Bearer ${newToken}`,
        };
        return Axios(originalRequest);
      }

      handleAuthFailure({ expired: true });
    }

    return Promise.reject(error);
  },
);

export default Axios;
