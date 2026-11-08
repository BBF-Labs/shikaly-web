"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/lib";
import {
  acceptInvitationRequest,
  getStaffActivityRequest,
  getStaffListRequest,
  getStaffMemberRequest,
  inviteStaffRequest,
  setStaffPinRequest,
  updateStaffRequest,
} from "@/services/staff.service";

/** Reads the staff roster and pending invitations for the business. */
export function useStaffListQuery(businessId?: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.staff.list(businessId),
    queryFn: () => getStaffListRequest(),
    enabled,
  });
}

/** Reads single staff member profile details. */
export function useStaffMemberQuery(staffId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.staff.member(staffId),
    queryFn: () => getStaffMemberRequest(staffId),
    enabled: enabled && !!staffId,
  });
}

/** Invites a new staff member or creates an account directly. */
export function useInviteStaffMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: inviteStaffRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.staff.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.tenancy.all });
    },
  });
}

/** Updates an existing staff member's title, role, branch, or status. */
export function useUpdateStaffMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateStaffRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.staff.all });
    },
  });
}

/** Sets or verifies a staff member's cashier quick-switch PIN. */
export function useSetStaffPinMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: setStaffPinRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.staff.all });
    },
  });
}

/** Reads recent sales, void, and discount activity for a staff member. */
export function useStaffActivityQuery(staffId: string) {
  return useQuery({
    queryKey: queryKeys.staff.activity(staffId),
    queryFn: () => getStaffActivityRequest(staffId),
    enabled: Boolean(staffId),
  });
}

export function useAcceptInvitationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: acceptInvitationRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.staff.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.tenancy.all });
    },
  });
}
