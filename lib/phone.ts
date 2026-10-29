import { AsYouType, isSupportedCountry, parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js";

export const DEFAULT_PHONE_REGION = "GH";

function toCountry(region: string | null | undefined): CountryCode | undefined {
  const code = (region ?? "").toUpperCase();
  return isSupportedCountry(code) ? code : undefined;
}

export function toE164(raw: string | null | undefined, region: string = DEFAULT_PHONE_REGION): string | null {
  if (!raw || !raw.trim()) return null;
  const parsed = parsePhoneNumberFromString(raw.trim(), toCountry(region));
  return parsed && parsed.isValid() ? parsed.number : null;
}

export function isValidPhone(raw: string | null | undefined, region: string = DEFAULT_PHONE_REGION): boolean {
  return toE164(raw, region) !== null;
}

export function formatNational(raw: string | null | undefined, region: string = DEFAULT_PHONE_REGION): string {
  if (!raw || !raw.trim()) return "";
  const parsed = parsePhoneNumberFromString(raw.trim(), toCountry(region));
  if (!parsed || !parsed.isValid()) return raw.trim();
  return parsed.country === toCountry(region) ? parsed.formatNational() : parsed.formatInternational();
}

export function formatAsYouType(raw: string, region: string = DEFAULT_PHONE_REGION): string {
  return new AsYouType(toCountry(region)).input(raw);
}

export function phoneValueFromInput(raw: string, region: string = DEFAULT_PHONE_REGION): string {
  return toE164(raw, region) ?? raw.trim();
}

export function normalizeIdentifier(raw: string, region: string = DEFAULT_PHONE_REGION): string {
  const trimmed = raw.trim();
  return trimmed.includes("@") ? trimmed : (toE164(trimmed, region) ?? trimmed);
}
