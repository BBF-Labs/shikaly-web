import type {
  IApiEnvelope,
  ICheckUpdateParams,
  IListUpdatesParams,
  IPublishReleaseRequest,
  IWithdrawReleaseRequest,
} from "@/interface";
import { unwrapArray, UPDATE_ENDPOINTS } from "@/lib";
import Axios from "@/utils/axios";

/** `GET /v1/updates/check` — checks for client app updates and required minimum versions. */
export async function checkUpdateReleaseRequest(params: ICheckUpdateParams): Promise<unknown> {
  const res = await Axios.get<IApiEnvelope<unknown>>(UPDATE_ENDPOINTS.check, {
    params,
  });
  return res.data.data;
}

/** `GET /v1/updates/releases/latest` — retrieves current release details for the release channel. */
export async function getLatestReleaseRequest(): Promise<unknown> {
  const res = await Axios.get<IApiEnvelope<unknown>>(UPDATE_ENDPOINTS.latestRelease);
  return res.data.data;
}

/** `GET /v1/updates/releases` — lists published releases and changelogs. */
export async function listReleasesRequest(params: IListUpdatesParams = {}): Promise<unknown[]> {
  const res = await Axios.get<IApiEnvelope<unknown[]>>(UPDATE_ENDPOINTS.releases, {
    params,
  });
  return unwrapArray(res.data);
}

/** `POST /v1/updates/releases` — publishes a new software release version. */
export async function publishReleaseRequest(data: IPublishReleaseRequest): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(UPDATE_ENDPOINTS.releases, data);
  return res.data.data;
}

/** `POST /v1/updates/releases/{id}/withdraw` — withdraws or deprecates a software release. */
export async function withdrawReleaseRequest(
  releaseId: string,
  data: IWithdrawReleaseRequest = {},
): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(UPDATE_ENDPOINTS.withdrawRelease(releaseId), data);
  return res.data.data;
}

/** `GET /v1/updates/version-policy` — validates client version against minimum required policies. */
export async function getVersionPolicyRequest(params: {
  app_version: string;
  channel?: "staging" | "stable" | string | null;
}): Promise<unknown> {
  const res = await Axios.get<IApiEnvelope<unknown>>(UPDATE_ENDPOINTS.versionPolicy, {
    params,
  });
  return res.data.data;
}
