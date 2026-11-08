"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { IFeedbackSettings } from "@/interface";
import { getFeedbackReportRequest, getFeedbackSettingsRequest, updateFeedbackSettingsRequest } from "@/services/display.service";

export function useFeedbackReportQuery(params: { from?: string; to?: string; branch_id?: string }) {
  return useQuery({ queryKey: ["feedback", "report", params], queryFn: () => getFeedbackReportRequest(params), retry: false });
}

export function useFeedbackSettingsQuery(enabled: boolean) {
  return useQuery({ queryKey: ["feedback", "settings"], queryFn: getFeedbackSettingsRequest, enabled, retry: false });
}

export function useUpdateFeedbackSettingsMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: IFeedbackSettings) => updateFeedbackSettingsRequest(body),
    onSuccess: (data) => queryClient.setQueryData(["feedback", "settings"], data),
  });
}
