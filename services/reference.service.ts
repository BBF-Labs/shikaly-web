import type {
  IApiEnvelope,
  IBusinessType,
  ICountry,
  ICountryRegions,
  ICurrency,
  IGeoDetection,
  IPaymentMode,
  IPaymentProviderRef,
  IReferenceOption,
  ITaxCode,
  IUnit,
} from "@/interface";
import { REFERENCE_ENDPOINTS, unwrapArray } from "@/lib";
import Axios from "@/utils/axios";

export async function getCountriesRequest(): Promise<ICountry[]> {
  const res = await Axios.get<IApiEnvelope<ICountry[]>>(REFERENCE_ENDPOINTS.countries);
  return unwrapArray<ICountry>(res.data);
}

export async function getCurrenciesRequest(): Promise<ICurrency[]> {
  const res = await Axios.get<IApiEnvelope<ICurrency[]>>(REFERENCE_ENDPOINTS.currencies);
  return unwrapArray<ICurrency>(res.data);
}

export async function getRegionsRequest(country: string): Promise<ICountryRegions> {
  const res = await Axios.get<IApiEnvelope<ICountryRegions>>(REFERENCE_ENDPOINTS.regions, {
    params: { country },
  });
  return res.data.data;
}

export async function detectGeoRequest(): Promise<IGeoDetection> {
  const res = await Axios.get<IApiEnvelope<IGeoDetection>>(REFERENCE_ENDPOINTS.geoDetect);
  return res.data.data;
}

export async function getBusinessTypesRequest(): Promise<IBusinessType[]> {
  const res = await Axios.get<IApiEnvelope<IBusinessType[]>>(REFERENCE_ENDPOINTS.businessTypes);
  return unwrapArray<IBusinessType>(res.data);
}

export async function getUnitsRequest(): Promise<IUnit[]> {
  const res = await Axios.get<IApiEnvelope<IUnit[]>>(REFERENCE_ENDPOINTS.units);
  return unwrapArray<IUnit>(res.data);
}

export async function getTaxCodesRequest(country?: string): Promise<ITaxCode[]> {
  const res = await Axios.get<IApiEnvelope<ITaxCode[]>>(REFERENCE_ENDPOINTS.taxCodes, {
    params: country ? { country } : undefined,
  });
  return unwrapArray<ITaxCode>(res.data);
}

export async function getBanksRequest(country?: string): Promise<IReferenceOption[]> {
  const res = await Axios.get<IApiEnvelope<IReferenceOption[]>>(REFERENCE_ENDPOINTS.banks, {
    params: country ? { country } : undefined,
  });
  return unwrapArray<IReferenceOption>(res.data);
}

export async function getMobileMoneyNetworksRequest(country?: string): Promise<IReferenceOption[]> {
  const res = await Axios.get<IApiEnvelope<IReferenceOption[]>>(REFERENCE_ENDPOINTS.mobileMoneyNetworks, {
    params: country ? { country } : undefined,
  });
  return unwrapArray<IReferenceOption>(res.data);
}

export async function getPaymentModesRequest(): Promise<IPaymentMode[]> {
  const res = await Axios.get<IApiEnvelope<IPaymentMode[]>>(REFERENCE_ENDPOINTS.paymentModes);
  return unwrapArray<IPaymentMode>(res.data);
}

export async function getPaymentProvidersRequest(country?: string): Promise<IPaymentProviderRef[]> {
  const res = await Axios.get<IApiEnvelope<IPaymentProviderRef[]>>(
    REFERENCE_ENDPOINTS.paymentProviders,
    {
      params: country ? { country } : undefined,
    },
  );
  return unwrapArray<IPaymentProviderRef>(res.data);
}

