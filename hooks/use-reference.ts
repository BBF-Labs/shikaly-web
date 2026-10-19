"use client";

import { useQuery } from "@tanstack/react-query";

import { queryKeys } from "@/lib";
import {
  detectGeoRequest,
  getBanksRequest,
  getBusinessTypesRequest,
  getCountriesRequest,
  getCurrenciesRequest,
  getMobileMoneyNetworksRequest,
  getPaymentModesRequest,
  getPaymentProvidersRequest,
  getRegionsRequest,
  getTaxCodesRequest,
  getUnitsRequest,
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

export function useBusinessTypesQuery() {
  return useQuery({
    queryKey: queryKeys.reference.businessTypes(),
    queryFn: getBusinessTypesRequest,
    staleTime: REFERENCE_STALE_TIME,
  });
}

export function useUnitsQuery() {
  return useQuery({
    queryKey: queryKeys.reference.units(),
    queryFn: getUnitsRequest,
    staleTime: REFERENCE_STALE_TIME,
  });
}

export function useTaxCodesQuery(country?: string) {
  return useQuery({
    queryKey: queryKeys.reference.taxCodes(country),
    queryFn: () => getTaxCodesRequest(country),
    enabled: !!country,
    staleTime: REFERENCE_STALE_TIME,
  });
}

export function useBanksQuery(country?: string) {
  return useQuery({
    queryKey: queryKeys.reference.banks(country),
    queryFn: () => getBanksRequest(country),
    enabled: !!country,
    staleTime: REFERENCE_STALE_TIME,
  });
}

export function useMobileMoneyNetworksQuery(country?: string) {
  return useQuery({
    queryKey: queryKeys.reference.mobileMoneyNetworks(country),
    queryFn: () => getMobileMoneyNetworksRequest(country),
    enabled: !!country,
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


export function useReferenceData(country?: string) {
  const countries = useCountriesQuery();
  const currencies = useCurrenciesQuery();
  const businessTypes = useBusinessTypesQuery();
  const units = useUnitsQuery();
  const taxCodes = useTaxCodesQuery(country);
  const banks = useBanksQuery(country);
  const mobileMoneyNetworks = useMobileMoneyNetworksQuery(country);
  const paymentProviders = usePaymentProvidersQuery(country);
  const paymentModes = usePaymentModesQuery();
  const geo = useGeoDetectQuery();

  return {
    countries,
    currencies,
    businessTypes,
    units,
    taxCodes,
    banks,
    mobileMoneyNetworks,
    paymentProviders,
    paymentModes,
    geo,
    isLoading:
      countries.isLoading ||
      currencies.isLoading ||
      businessTypes.isLoading ||
      units.isLoading ||
      taxCodes.isLoading ||
      banks.isLoading ||
      mobileMoneyNetworks.isLoading ||
      paymentProviders.isLoading ||
      paymentModes.isLoading ||
      geo.isLoading,
  };
}
