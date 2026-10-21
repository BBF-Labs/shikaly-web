"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";

import { FeedbackView } from "@/components/dashboard";
import { useFeedbackReportQuery, useFeedbackSettingsQuery, useUpdateFeedbackSettingsMutation } from "@/hooks/use-feedback";
import { useBusinessesQuery } from "@/hooks/use-tenancy";
import { daysAgoISO, describeRequestError, formatDayISO, useScopeStore } from "@/lib";

export default function FeedbackPage() {
  const businessId = useScopeStore((state) => state.businessId);
  const branchId = useScopeStore((state) => state.branchId);
  const businesses = useBusinessesQuery();
  const role = businesses.data?.find((candidate) => candidate.id === businessId)?.role;
  const canEdit = role === "owner" || role === "manager" || role === "business_administrator";
  const [days, setDays] = useState<7 | 30 | 90>(30);
  const params = useMemo(
    () => ({ from: daysAgoISO(days), to: formatDayISO(new Date()), ...(branchId && branchId !== "all" ? { branch_id: branchId } : {}) }),
    [days, branchId],
  );
  const report = useFeedbackReportQuery(params);
  const settings = useFeedbackSettingsQuery(canEdit);
  const update = useUpdateFeedbackSettingsMutation();

  return (
    <FeedbackView
      report={report.data}
      loading={report.isLoading}
      days={days}
      settings={settings.data}
      canEditSettings={canEdit}
      savingSettings={update.isPending}
      onDays={setDays}
      onSettings={(next) => update.mutate(next, { onError: (error) => toast.error(describeRequestError(error)) })}
    />
  );
}
