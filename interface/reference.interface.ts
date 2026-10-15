/**
 * Reference data (`routes/api/reference.php` on the backend): countries, their regions, and the
 * edge-detected visitor country. Shapes copied from `ReferenceDataController`.
 */

/** One row of `GET /v1/reference/countries`. */
export interface ICountry {
  code: string;
  name: string;
  dial_code: string | null;
  currency: string | null;
  flag: string | null;
  /** A regex source, e.g. GhanaPost GPS `^[A-Z]{2}-[0-9]{3,4}-[0-9]{4}$`; null where none applies. */
  digital_address_pattern: string | null;
}

/** `GET /v1/reference/regions?country=GH`. Regions are plain names; the backend has no region ids yet. */
export interface ICountryRegions {
  country_code: string;
  country_name: string;
  regions: string[];
}

export interface ICurrency {
  code: string;
  name: string;
  symbol: string;
  decimals: number;
  minor_unit: number;
}

/** `GET /v1/reference/geo/detect`: falls back to Ghana when there's no edge header. */
export interface IGeoDetection {
  detected_country: Pick<ICountry, "code" | "name" | "flag" | "dial_code">;
  currency: ICurrency;
  is_edge_detected: boolean;
}
