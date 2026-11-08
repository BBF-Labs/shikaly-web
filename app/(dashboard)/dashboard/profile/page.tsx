"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { toast } from "sonner";

import { DashboardLoadError, ProfileView } from "@/components/dashboard";
import { Skeleton } from "@/components/ui/skeleton";
import { useAvailability } from "@/hooks/use-availability";
import {
  useAuthoritiesQuery,
  useChangePasswordMutation,
  useConfirmTwoFactorMutation,
  useDeletePasskeyMutation,
  useDisableTwoFactorMutation,
  useEnableTwoFactorMutation,
  usePasskeysQuery,
  useProfileQuery,
  useRecoveryCodesQuery,
  useRegenerateRecoveryCodesMutation,
  useRegisterPasskeyMutation,
  useRevokeOtherSessionsMutation,
  useRevokeSessionMutation,
  useSessionsQuery,
  useUpdateProfileMutation,
} from "@/hooks/use-profile";
import type {
  IChangePasswordRequest,
  IUpdateProfileRequest,
} from "@/interface";
import {
  describeRequestError,
  PasskeyError,
  ROUTES,
  useAuthStore,
  useScopeStore,
} from "@/lib";

export default function ProfilePage() {
  const router = useRouter();
  const businessId = useScopeStore((state) => state.businessId);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  // Queries
  const profileQuery = useProfileQuery();
  const [typedEmail, setTypedEmail] = useState("");
  const [typedPhone, setTypedPhone] = useState("");
  const emailCheck = useAvailability({ field: "email", value: typedEmail, mine: true, unchangedFrom: profileQuery.data?.email });
  const phoneCheck = useAvailability({ field: "phone", value: typedPhone, mine: true, unchangedFrom: profileQuery.data?.phone });
  const handleIdentifierChange = useCallback((field: "email" | "phone", value: string) => {
    if (field === "email") setTypedEmail(value);
    else setTypedPhone(value);
  }, []);
  const passkeysQuery = usePasskeysQuery();
  const sessionsQuery = useSessionsQuery();
  const authoritiesQuery = useAuthoritiesQuery(businessId);
  const recoveryCodesQuery = useRecoveryCodesQuery(Boolean(profileQuery.data?.two_factor_enabled));

  // Mutations
  const updateProfileMutation = useUpdateProfileMutation();
  const changePasswordMutation = useChangePasswordMutation();
  const registerPasskeyMutation = useRegisterPasskeyMutation();
  const deletePasskeyMutation = useDeletePasskeyMutation();
  const revokeSessionMutation = useRevokeSessionMutation();
  const revokeOtherSessionsMutation = useRevokeOtherSessionsMutation();
  const enableTwoFactorMutation = useEnableTwoFactorMutation();
  const confirmTwoFactorMutation = useConfirmTwoFactorMutation();
  const disableTwoFactorMutation = useDisableTwoFactorMutation();
  const regenerateRecoveryCodesMutation = useRegenerateRecoveryCodesMutation();

  const handleSignOut = () => {
    clearAuth();
    router.push(ROUTES.SIGN_IN);
  };

  if (profileQuery.isLoading) {
    return (
      <div className="flex flex-col gap-6 w-full max-w-6xl mx-auto animate-pulse">
        <div className="card p-8 bg-card border-stone/20 h-44 rounded-[1rem] flex items-center gap-6">
          <Skeleton className="size-20 rounded-full" />
          <div className="space-y-3 flex-1">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-4 w-64" />
            <Skeleton className="h-4 w-36" />
          </div>
        </div>
        <Skeleton className="h-12 w-96 rounded-[1rem]" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-96 rounded-[1rem] lg:col-span-2" />
          <Skeleton className="h-72 rounded-[1rem]" />
        </div>
      </div>
    );
  }

  if (profileQuery.isError || !profileQuery.data) {
    return (
      <div className="w-full max-w-4xl mx-auto py-12">
        <DashboardLoadError
          message={describeRequestError(profileQuery.error)}
          onRetry={() => void profileQuery.refetch()}
          retrying={profileQuery.isFetching}
          onSignOut={handleSignOut}
        />
      </div>
    );
  }

  const handleUpdateProfile = async (payload: IUpdateProfileRequest) => {
    try {
      await updateProfileMutation.mutateAsync(payload);
      toast.success("Profile details updated successfully");
    } catch (error) {
      toast.error(describeRequestError(error));
    }
  };

  const handleChangePassword = async (payload: IChangePasswordRequest) => {
    try {
      await changePasswordMutation.mutateAsync(payload);
      toast.success("Password changed successfully");
    } catch (error) {
      toast.error(describeRequestError(error));
    }
  };

  const handleEnrollPasskey = async (name: string) => {
    try {
      await registerPasskeyMutation.mutateAsync(name);
      toast.success("Passkey registered successfully! You can now use it to sign in.");
    } catch (error) {
      if (error instanceof PasskeyError) {
        toast.error(error.message);
      } else {
        toast.error(describeRequestError(error));
      }
      throw error;
    }
  };

  const handleDeletePasskey = async (passkeyId: string) => {
    try {
      await deletePasskeyMutation.mutateAsync(passkeyId);
      toast.success("Passkey removed");
    } catch (error) {
      toast.error(describeRequestError(error));
    }
  };

  const handleRevokeSession = async (sessionId: string) => {
    try {
      await revokeSessionMutation.mutateAsync(sessionId);
      toast.success("Session revoked");
    } catch (error) {
      toast.error(describeRequestError(error));
    }
  };

  const handleRevokeOtherSessions = async () => {
    try {
      await revokeOtherSessionsMutation.mutateAsync();
      toast.success("All other active sessions revoked");
    } catch (error) {
      toast.error(describeRequestError(error));
    }
  };

  const handleEnableTwoFactor = async () => {
    try {
      return await enableTwoFactorMutation.mutateAsync();
    } catch (error) {
      toast.error(describeRequestError(error));
      throw error;
    }
  };

  const handleConfirmTwoFactor = async (code: string, provider?: string) => {
    try {
      await confirmTwoFactorMutation.mutateAsync({ code, provider });
    } catch (error) {
      toast.error(describeRequestError(error));
      throw error;
    }
  };

  const handleDisableTwoFactor = async () => {
    try {
      await disableTwoFactorMutation.mutateAsync();
    } catch (error) {
      toast.error(describeRequestError(error));
      throw error;
    }
  };

  const handleRegenerateRecoveryCodes = async () => {
    try {
      return await regenerateRecoveryCodesMutation.mutateAsync();
    } catch (error) {
      toast.error(describeRequestError(error));
      throw error;
    }
  };

  return (
    <ProfileView
      profile={profileQuery.data}
      emailStatus={emailCheck.status}
      phoneStatus={phoneCheck.status}
      onIdentifierChange={handleIdentifierChange}
      passkeys={passkeysQuery.data ?? []}
      sessions={sessionsQuery.data ?? []}
      authorities={authoritiesQuery.data ?? profileQuery.data.authorities ?? []}
      recoveryCodes={recoveryCodesQuery.data ?? []}
      isSavingProfile={updateProfileMutation.isPending}
      isChangingPassword={changePasswordMutation.isPending}
      isEnrollingPasskey={registerPasskeyMutation.isPending}
      isDeletingPasskey={deletePasskeyMutation.isPending}
      isRevokingSession={revokeSessionMutation.isPending}
      isRevokingAllSessions={revokeOtherSessionsMutation.isPending}
      isEnablingTwoFactor={enableTwoFactorMutation.isPending}
      isConfirmingTwoFactor={confirmTwoFactorMutation.isPending}
      isDisablingTwoFactor={disableTwoFactorMutation.isPending}
      isRegeneratingCodes={regenerateRecoveryCodesMutation.isPending}
      onUpdateProfile={handleUpdateProfile}
      onChangePassword={handleChangePassword}
      onEnrollPasskey={handleEnrollPasskey}
      onDeletePasskey={handleDeletePasskey}
      onRevokeSession={handleRevokeSession}
      onRevokeOtherSessions={handleRevokeOtherSessions}
      onEnableTwoFactor={handleEnableTwoFactor}
      onConfirmTwoFactor={handleConfirmTwoFactor}
      onDisableTwoFactor={handleDisableTwoFactor}
      onRegenerateRecoveryCodes={handleRegenerateRecoveryCodes}
      onSignOut={handleSignOut}
    />
  );
}
