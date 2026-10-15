import type { IApiEnvelope, ICountry, ICountryRegions, ICurrency, IGeoDetection } from "@/interface";
import { REFERENCE_ENDPOINTS, unwrapArray } from "@/lib";
import Axios from "@/utils/axios";

/** `GET /v1/reference/countries` — every country Shikaly trades in. */
export async function getCountriesRequest(): Promise<ICountry[]> {
  const res = await Axios.get<IApiEnvelope<ICountry[]>>(REFERENCE_ENDPOINTS.countries);
  return unwrapArray<ICountry>(res.data);
}

/** `GET /v1/reference/currencies` — every ISO currency supported across Shikaly. */
export async function getCurrenciesRequest(): Promise<ICurrency[]> {
  const res = await Axios.get<IApiEnvelope<ICurrency[]>>(REFERENCE_ENDPOINTS.currencies);
  return unwrapArray<ICurrency>(res.data);
}

/** `GET /v1/reference/regions` — the first-level regions of one country. */
export async function getRegionsRequest(country: string): Promise<ICountryRegions> {
  const res = await Axios.get<IApiEnvelope<ICountryRegions>>(REFERENCE_ENDPOINTS.regions, {
    params: { country },
  });
  return res.data.data;
}

/** `GET /v1/reference/geo/detect` — the visitor's country from edge headers, Ghana otherwise. */
export async function detectGeoRequest(): Promise<IGeoDetection> {
  const res = await Axios.get<IApiEnvelope<IGeoDetection>>(REFERENCE_ENDPOINTS.geoDetect);
  return res.data.data;
}
