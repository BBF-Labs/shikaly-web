"use client";

import { useQuery } from "@tanstack/react-query";

import { queryKeys } from "@/lib";
import {
  detectGeoRequest,
  getCountriesRequest,
  getCurrenciesRequest,
  getRegionsRequest,
} from "@/services/reference.service";

/** Reference data only changes with a backend deploy. */
const REFERENCE_STALE_TIME = 24 * 60 * 60 * 1000;

/** Every country Shikaly supports. */
export function useCountriesQuery() {
  return useQuery({
    queryKey: queryKeys.reference.countries(),
    queryFn: getCountriesRequest,
    staleTime: REFERENCE_STALE_TIME,
  });
}

/** All ISO currencies supported by Shikaly. */
export function useCurrenciesQuery() {
  return useQuery({
    queryKey: queryKeys.reference.currencies(),
    queryFn: getCurrenciesRequest,
    staleTime: REFERENCE_STALE_TIME,
  });
}

/** The regions of one country; idle until a country is chosen. */
export function useRegionsQuery(country: string) {
  return useQuery({
    queryKey: queryKeys.reference.regions(country),
    queryFn: () => getRegionsRequest(country),
    enabled: !!country,
    staleTime: REFERENCE_STALE_TIME,
  });
}

/** The visitor's country, detected at the edge (Ghana when it can't tell). */
export function useGeoDetectQuery() {
  return useQuery({
    queryKey: queryKeys.reference.geo(),
    queryFn: detectGeoRequest,
    staleTime: REFERENCE_STALE_TIME,
  });
}
