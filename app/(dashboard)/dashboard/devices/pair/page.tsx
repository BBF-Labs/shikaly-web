"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { DevicePairForm } from "@/components/pos";
import { useClaimDeviceMutation } from "@/hooks/use-devices";
import { usePairedDevice } from "@/hooks/use-paired-device";
import { useProfileQuery } from "@/hooks/use-profile";
import { useSetStaffPinMutation, useStaffListQuery } from "@/hooks/use-staff";
import { useBranchesQuery, useBusinessesQuery } from "@/hooks/use-tenancy";
import type { TMembershipRole } from "@/interface";
import { describeRequestError, ROUTES, SCOPE_ALL_VALUE, useScopeStore } from "@/lib";

/** Roles that may register a till for their business. */
const PAIRING_ROLES: TMembershipRole[] = ["owner", "business_administrator", "manager"];

/**
 * An owner or manager turns this browser into a till: picks the branch, names the terminal, and
 * the till keeps its device token locally. The group layout has resolved the business first.
 */
export default function DevicePairPage() {
  const router = useRouter();
  const businessId = useScopeStore((state) => state.businessId);
  const branchId = useScopeStore((state) => state.branchId);
  const profile = useProfileQuery();
  const businesses = useBusinessesQuery();
  const branches = useBranchesQuery(businessId);
  const claimDevice = useClaimDeviceMutation();
  const setStaffPin = useSetStaffPinMutation();
  const [pairedDevice, setPairedDevice] = usePairedDevice(businessId);
  const staffList = useStaffListQuery(businessId);
  const me = staffList.data?.staff.find((member) => member.user_id === profile.data?.id);
  const requirePin = !!me && !(me.has_pin === true || me.has_pin === "true" || me.has_pin === "1");

  const membership = businesses.data?.find((business) => business.id === businessId);
  const branchList = branches.data ?? [];
  const defaultBranchId =
    branchId && branchId !== SCOPE_ALL_VALUE
      ? branchId
      : (branchList.find((branch) => branch.is_main) ?? branchList[0])?.id ?? "";

  const handlePair = ({
    branchId: pairBranchId,
    name,
    pin,
  }: {
    branchId: string;
    name: string;
    pin?: string;
  }) => {
    claimDevice.mutate(
      {
        business_id: businessId,
        branch_id: pairBranchId,
        name,
        mode: "cloud",
        platform: "web",
        user_agent: typeof navigator === "undefined" ? null : navigator.userAgent,
      },
      {
        onSuccess: async (result) => {
          setPairedDevice({
            device_id: result.device.id,
            device_token: result.device_token,
            name: result.device.name,
            business_id: result.device.business_id,
            business_name: membership?.name ?? "Your shop",
            business_code: membership?.business_code ?? null,
            branch_id: result.device.branch_id,
            branch_name: branchList.find((branch) => branch.id === result.device.branch_id)?.name ?? "Your branch",
            pin_length: result.pin_length,
            paired_at: result.device.paired_at,
          });

          if (pin && profile.data?.id) {
            try {
              await setStaffPin.mutateAsync({
                staffId: profile.data.id,
                body: { pin, action: "set" },
              });
              toast.success(`This browser is now ${result.device.name}. Your cashier PIN is set.`);
            } catch {
              toast.success(`This browser is now ${result.device.name}.`);
            }
          } else {
            toast.success(`This browser is now ${result.device.name}.`);
          }
        },
      },
    );
  };

  // The lock screen ends whatever session reaches it, so the owner is signed out there — clearing
  // it here would let this layout's own "signed out, go to /login" redirect win the race.
  const handleOpenTill = () => router.replace(ROUTES.CASHIER_PIN_SIGN_IN);

  const handleUnpair = () => {
    setPairedDevice(null, businessId);
    toast.info("This browser is no longer a till for this business.");
  };

  // Remount the form once the branches arrive, so its branch default can use them.
  return (
    <DevicePairForm
      key={defaultBranchId}
      businessName={membership?.name ?? "your shop"}
      branches={branchList}
      defaultBranchId={defaultBranchId}
      pairedDevice={pairedDevice}
      canPair={!!membership && PAIRING_ROLES.includes(membership.role)}
      requirePin={requirePin}
      onPair={handlePair}
      pending={claimDevice.isPending}
      error={claimDevice.error ? describeRequestError(claimDevice.error) : null}
      onOpenTill={handleOpenTill}
      onUnpair={handleUnpair}
    />
  );
}
