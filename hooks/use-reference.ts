"use client";

import { useQuery } from "@tanstack/react-query";

import { queryKeys } from "@/lib";
import {
  detectGeoRequest,
  getCategoriesRequest,
  getCountriesRequest,
  getCurrenciesRequest,
  getPaymentModesRequest,
  getPaymentProvidersRequest,
  getRegionsRequest,
} from "@/services/reference.service";

const REFERENCE_STALE_TIME = 24 * 60 * 60 * 1000;

export function useCountriesQuery() {
  return useQuery({
    queryKey: queryKeys.reference.countries(),
    queryFn: getCountriesRequest,
    staleTime: REFERENCE_STALE_TIME,
  });
}

export function useCurrenciesQuery() {
  return useQuery({
    queryKey: queryKeys.reference.currencies(),
    queryFn: getCurrenciesRequest,
    staleTime: REFERENCE_STALE_TIME,
  });
}

export function useRegionsQuery(country: string) {
  return useQuery({
    queryKey: queryKeys.reference.regions(country),
    queryFn: () => getRegionsRequest(country),
    enabled: !!country,
    staleTime: REFERENCE_STALE_TIME,
  });
}

export function useGeoDetectQuery() {
  return useQuery({
    queryKey: queryKeys.reference.geo(),
    queryFn: detectGeoRequest,
    staleTime: REFERENCE_STALE_TIME,
  });
}

export function useCategoriesQuery() {
  return useQuery({
    queryKey: queryKeys.reference.categories(),
    queryFn: getCategoriesRequest,
    staleTime: REFERENCE_STALE_TIME,
  });
}

export function usePaymentModesQuery() {
  return useQuery({
    queryKey: queryKeys.reference.paymentModes(),
    queryFn: getPaymentModesRequest,
    staleTime: REFERENCE_STALE_TIME,
  });
}

export function usePaymentProvidersQuery(country?: string) {
  return useQuery({
    queryKey: queryKeys.reference.paymentProviders(country),
    queryFn: () => getPaymentProvidersRequest(country),
    staleTime: REFERENCE_STALE_TIME,
  });
}

