"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/lib";
import {
  checkUpdateReleaseRequest,
  getLatestReleaseRequest,
  getVersionPolicyRequest,
  listReleasesRequest,
  publishReleaseRequest,
  withdrawReleaseRequest,
} from "@/services/updates.service";
import type { ICheckUpdateParams, IListUpdatesParams, IPublishReleaseRequest, IWithdrawReleaseRequest } from "@/interface";

/** Checks if a newer software version is available for the current client. */
export function useCheckUpdateQuery(params: ICheckUpdateParams) {
  return useQuery({
    queryKey: queryKeys.updates.check(params.current_version, params.channel ?? undefined),
    queryFn: () => checkUpdateReleaseRequest(params),
    enabled: !!params.current_version,
  });
}

/** Reads the latest software release metadata and mandatory version constraints. */
export function useLatestReleaseQuery() {
  return useQuery({
    queryKey: queryKeys.updates.latest(),
    queryFn: () => getLatestReleaseRequest(),
  });
}

/** Validates client version against minimum required policies. */
export function useVersionPolicyQuery(appVersion: string, channel?: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.updates.versionPolicy(appVersion, channel),
    queryFn: () => getVersionPolicyRequest({ app_version: appVersion, channel }),
    enabled: enabled && !!appVersion,
  });
}

/** Reads published software version releases and changelogs. */
export function useReleasesQuery(params: IListUpdatesParams = {}) {
  return useQuery({
    queryKey: queryKeys.updates.releases(params as Record<string, unknown>),
    queryFn: () => listReleasesRequest(params),
  });
}

/** Publishes a new software release to staging or production release channel. */
export function usePublishReleaseMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: IPublishReleaseRequest) => publishReleaseRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.updates.all });
    },
  });
}

/** Withdraws or recalls a buggy or compromised software release. */
export function useWithdrawReleaseMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ releaseId, data }: { releaseId: string; data?: IWithdrawReleaseRequest }) =>
      withdrawReleaseRequest(releaseId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.updates.all });
    },
  });
}
