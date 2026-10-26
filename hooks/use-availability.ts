"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { checkAvailabilityRequest, type TAvailabilityField } from "@/services/availability.service";

export type TAvailabilityStatus = "idle" | "checking" | "available" | "taken" | "unknown";

const DEBOUNCE_MS = 400;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^[\d\s+()-]{7,20}$/;

function isWellFormed(field: TAvailabilityField, value: string): boolean {
  return field === "email" ? EMAIL_PATTERN.test(value) : PHONE_PATTERN.test(value) && value.replace(/\D/g, "").length >= 9;
}

export function useAvailability({ field, value, mine = false, unchangedFrom }: { field: TAvailabilityField; value: string; mine?: boolean; unchangedFrom?: string | null }) {
  const trimmed = value.trim();
  const [settled, setSettled] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setSettled(trimmed), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [trimmed]);

  const sameAsSaved = Boolean(unchangedFrom) && trimmed.toLowerCase() === (unchangedFrom ?? "").trim().toLowerCase();
  const checkable = !sameAsSaved && isWellFormed(field, settled);

  const query = useQuery({
    queryKey: ["availability", field, mine, settled.toLowerCase()],
    queryFn: () => checkAvailabilityRequest(field, settled, mine),
    enabled: checkable,
    staleTime: 30_000,
    retry: false,
  });

  let status: TAvailabilityStatus = "idle";
  if (trimmed === "" || sameAsSaved || !isWellFormed(field, trimmed)) status = "idle";
  else if (trimmed !== settled || query.isFetching) status = "checking";
  else if (query.isError) status = "unknown";
  else if (query.data === true) status = "available";
  else if (query.data === false) status = "taken";

  return { status, taken: status === "taken" };
}
