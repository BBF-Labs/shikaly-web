export interface ICountry {
  code: string;
  name: string;
  dial_code: string | null;
  currency: string | null;
  flag: string | null;
  digital_address_pattern: string | null;
  phone_placeholder?: string | null;
  city_example?: string | null;
  address_example?: string | null;
  tax_summary?: string | null;
  regions?: string[];
}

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

export interface IGeoDetection {
  detected_country: Pick<ICountry, "code" | "name" | "flag" | "dial_code">;
  currency: ICurrency;
  is_edge_detected: boolean;
}

export interface IChecklistTaskDefinition {
  id: string;
  title: string;
  description: string;
}

export interface IBusinessType {
  code: string;
  name: string;
  description: string;
  icon: string;
  capabilities: string[];
  checklist: IChecklistTaskDefinition[];
  sort: number;
}

export interface IUnit {
  code: string;
  name: string;
  symbol: string;
  kind: string;
}

export interface ITaxCode {
  code: string;
  name: string;
  rate_bp: number;
  effective_from: string | null;
  effective_to: string | null;
}

export interface IReferenceOption {
  code: string;
  name: string;
}

export interface IPaymentMode {
  id: "manual_only" | "integrated";
  title: string;
  badge: string;
  price: string;
  fee: string;
  desc: string;
  pros: string[];
  cons: string[];
  footer?: string;
}

export interface IPaymentProviderRef {
  code: string;
  name: string;
  badge?: string | null;
  fee?: string | null;
  pros: string[];
  cons: string[];
  supported_countries: string[];
  supported_channels: string[];
  is_active: boolean;
}

