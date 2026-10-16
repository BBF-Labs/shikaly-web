"use client";

import { useRouter } from "next/navigation";
import { parseAsStringLiteral, useQueryState } from "nuqs";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import {
  BusinessRegistrationStep,
  COMPLIANCE_SECTIONS,
  DirectorsStep,
  PayoutsAccessDenied,
  PayoutsLoadError,
  PayoutsSkeleton,
  ReviewStep,
  SettlementAccountStep,
  StepUpDialog,
  TaxStep,
  VERIFY_STEP_IDS,
  VerificationSubmitted,
  VerifyWizardFrame,
  type TStepIntent,
  type TVerifyStep,
} from "@/components/compliance";
import {
  useComplianceDocumentsQuery,
  useComplianceStatusQuery,
  useSaveComplianceProfileMutation,
  useSaveSettlementAccountMutation,
  useSubmitComplianceReviewMutation,
  useUploadComplianceDocumentMutation,
} from "@/hooks/use-compliance";
import { useStepUpMutation } from "@/hooks/use-step-up";
import { useBusinessesQuery } from "@/hooks/use-tenancy";
import type { IComplianceProfileRequest, IReviewNote, ISettlementAccountRequest, TComplianceStep, TStepUpFactor } from "@/interface";
import {
  API_ERROR_CODES,
  describeRequestError,
  getErrorCode,
  getFieldErrors,
  isForbiddenError,
  PAYOUTS,
  ROUTES,
  useScopeStore,
} from "@/lib";

const NO_REVIEW_NOTES: IReviewNote[] = [];
const STEP_PARAM = parseAsStringLiteral(VERIFY_STEP_IDS);
const STEP_UP_REASON = "You're changing where we pay your card and MoMo takings.";
const SAVED_FOR_LATER = "Saved. Pick up where you left off any time.";

/** Statuses where the details are with the reviewer and can't be edited. */
const LOCKED_STATUSES = new Set(["submitted", "under_review"]);

/** Why the step-up check failed, in words the owner can act on. */
function describeStepUpError(error: unknown): string {
  switch (getErrorCode(error)) {
    case API_ERROR_CODES.MFA_CHALLENGE_FAILED:
      return "That code isn't right or has expired. Check your authenticator app and try again.";
    case API_ERROR_CODES.INVALID_CURRENT_PASSWORD:
      return "That password isn't right. Try again.";
    default:
      return describeRequestError(error);
  }
}

/** Why saving the account after a successful check failed, unless it's about one of the fields. */
function describeSettlementError(error: unknown): string | null {
  if (!error || getFieldErrors(error)) return null;
  if (getErrorCode(error) === API_ERROR_CODES.INVALID_STEP_UP_TICKET) {
    return "That security check has expired. Confirm it's you again.";
  }
  return describeRequestError(error);
}

/**
 * Journey 4: the payouts verification wizard. Each section saves on its own, so the owner can leave
 * and come back; the open step lives in `?step=`. Changing the settlement account needs a step-up.
 */
export default function PayoutsVerifyPage() {
  const router = useRouter();
  const businessId = useScopeStore((state) => state.businessId);
  const businesses = useBusinessesQuery();
  const membership = businesses.data?.find((candidate) => candidate.id === businessId);
  const allowed = !!membership && PAYOUTS.ROLES.includes(membership.role);

  const compliance = useComplianceStatusQuery(businessId, allowed);
  const documents = useComplianceDocumentsQuery(businessId, allowed);
  const saveProfile = useSaveComplianceProfileMutation(businessId);
  const saveSettlement = useSaveSettlementAccountMutation(businessId);
  const upload = useUploadComplianceDocumentMutation(businessId);
  const submitReview = useSubmitComplianceReviewMutation(businessId);
  const stepUp = useStepUpMutation();

  const [stepParam, setStepParam] = useQueryState("step", STEP_PARAM);
  const [navigated, setNavigated] = useState(false);
  const [pendingAccount, setPendingAccount] = useState<{ body: ISettlementAccountRequest; intent: TStepIntent } | null>(
    null,
  );

  const data = compliance.data;
  const notes = data?.status === "needs_changes" ? data.review_notes : NO_REVIEW_NOTES;
  const flagged = useMemo(() => [...new Set(notes.map((note) => note.step))], [notes]);

  const defaultStep: TVerifyStep =
    flagged[0] ?? COMPLIANCE_SECTIONS.find((section) => data && !data.steps[section]) ?? "review";
  const step = stepParam ?? defaultStep;

  const goTo = (next: TVerifyStep) => {
    saveProfile.reset();
    submitReview.reset();
    setNavigated(true);
    void setStepParam(next);
    window.scrollTo({ top: 0 });
  };

  const afterSave = (saved: TVerifyStep, intent: TStepIntent) => {
    if (intent === "exit") {
      toast.success(SAVED_FOR_LATER);
      router.push(ROUTES.PAYOUTS);
      return;
    }
    goTo(VERIFY_STEP_IDS[VERIFY_STEP_IDS.indexOf(saved) + 1] ?? "review");
  };

  const back = (from: TVerifyStep) => goTo(VERIFY_STEP_IDS[Math.max(0, VERIFY_STEP_IDS.indexOf(from) - 1)]);

  const saveSection = (section: TComplianceStep, body: IComplianceProfileRequest, intent: TStepIntent) =>
    saveProfile.mutate(body, { onSuccess: () => afterSave(section, intent) });

  const handleStepUp = (factor: TStepUpFactor, code: string) => {
    if (!pendingAccount) return;
    const { body, intent } = pendingAccount;
    saveSettlement.reset();
    stepUp.mutate(
      { action_type: "change_settlement_account", factor, code: code || null, business_id: businessId },
      {
        onSuccess: (ticket) =>
          saveSettlement.mutate(
            { body, stepUpTicket: ticket.ticket },
            {
              onSuccess: () => {
                setPendingAccount(null);
                toast.success("Settlement account saved.");
                if (data?.status === "approved") router.push(ROUTES.PAYOUTS);
                else afterSave("settlement_account", intent);
              },
              // A field the backend rejected goes back on the form, not in the dialog.
              onError: (error) => {
                if (getFieldErrors(error)) setPendingAccount(null);
              },
            },
          ),
      },
    );
  };

  if (membership && !allowed) return <PayoutsAccessDenied />;
  if (compliance.isError) {
    if (isForbiddenError(compliance.error)) return <PayoutsAccessDenied />;
    return (
      <PayoutsLoadError
        message={describeRequestError(compliance.error)}
        onRetry={() => void compliance.refetch()}
        retrying={compliance.isFetching}
      />
    );
  }
  if (!data) return <PayoutsSkeleton variant="wizard" />;

  const changingAccount = data.status === "approved" && stepParam === "settlement_account";
  if (LOCKED_STATUSES.has(data.status) || (data.status === "approved" && !changingAccount)) {
    return (
      <VerificationSubmitted
        compliance={data}
        onViewPayouts={() => router.push(ROUTES.PAYOUTS)}
        onBackToDashboard={() => router.push(ROUTES.DASHBOARD)}
      />
    );
  }

  const documentList = documents.data ?? [];
  const uploadDocument = upload.mutateAsync;
  const profileError = saveProfile.error && !getFieldErrors(saveProfile.error) ? describeRequestError(saveProfile.error) : null;
  const profileFieldErrors = getFieldErrors(saveProfile.error);

  let content: React.ReactNode;
  switch (step) {
    case "business_registration":
      content = (
        <BusinessRegistrationStep
          initial={data.business_registration}
          documents={documentList}
          notes={notes}
          serverErrors={profileFieldErrors}
          onUpload={uploadDocument}
          onSubmit={(body, intent) => saveSection("business_registration", { business_registration: body }, intent)}
          pending={saveProfile.isPending}
          focusHeading={navigated}
        />
      );
      break;
    case "tax":
      content = (
        <TaxStep
          initial={data.tax}
          notes={notes}
          serverErrors={profileFieldErrors}
          onBack={() => back("tax")}
          onSubmit={(body, intent) => saveSection("tax", { tax: body }, intent)}
          pending={saveProfile.isPending}
          focusHeading={navigated}
        />
      );
      break;
    case "directors":
      content = (
        <DirectorsStep
          initial={data.directors}
          documents={documentList}
          notes={notes}
          serverErrors={profileFieldErrors}
          onUpload={uploadDocument}
          onBack={() => back("directors")}
          onSubmit={(directors, intent) => saveSection("directors", { directors }, intent)}
          pending={saveProfile.isPending}
          focusHeading={navigated}
        />
      );
      break;
    case "settlement_account":
      content = (
        <SettlementAccountStep
          current={data.settlement_account}
          mode={changingAccount ? "change" : "wizard"}
          suggestedAccountName={membership?.name}
          notes={notes}
          serverErrors={getFieldErrors(saveSettlement.error)}
          onBack={() => (changingAccount ? router.push(ROUTES.PAYOUTS) : back("settlement_account"))}
          onSubmit={(body, intent) => {
            stepUp.reset();
            saveSettlement.reset();
            setPendingAccount({ body, intent });
          }}
          onKeep={(intent) => afterSave("settlement_account", intent)}
          pending={!!pendingAccount}
          focusHeading={navigated}
        />
      );
      break;
    case "review":
      content = (
        <ReviewStep
          compliance={data}
          documents={documentList}
          onEdit={goTo}
          onBack={() => back("review")}
          onSubmit={() =>
            submitReview.mutate(undefined, {
              onSuccess: () => {
                void setStepParam(null);
                window.scrollTo({ top: 0 });
              },
            })
          }
          pending={submitReview.isPending}
          error={submitReview.error ? describeRequestError(submitReview.error) : null}
          focusHeading={navigated}
        />
      );
      break;
  }

  return (
    <>
      <VerifyWizardFrame
        current={step}
        completed={data.steps}
        flagged={flagged}
        onSelectStep={goTo}
        single={changingAccount}
        saveError={profileError}
      >
        {content}
      </VerifyWizardFrame>
      {pendingAccount && (
        <StepUpDialog
          open
          reason={STEP_UP_REASON}
          onCancel={() => setPendingAccount(null)}
          onConfirm={handleStepUp}
          pending={stepUp.isPending || saveSettlement.isPending}
          error={stepUp.error ? describeStepUpError(stepUp.error) : describeSettlementError(saveSettlement.error)}
        />
      )}
    </>
  );
}
