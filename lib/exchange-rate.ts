/**
 * Reference exchange rates and localization helpers for onboarding and pricing.
 */

export const CURRENCY_SYMBOLS: Record<string, string> = {
  GHS: "GH₵",
  USD: "$",
  EUR: "€",
  GBP: "£",
  NGN: "₦",
  KES: "KSh ",
  XOF: "CFA ",
  ZAR: "R ",
};

/** Approximate mid-market benchmarks against USD for onboarding estimations. */
export const USD_EXCHANGE_BENCHMARKS: Record<string, number> = {
  USD: 1.0,
  GHS: 15.85,
  NGN: 1620.0,
  KES: 129.5,
  EUR: 0.92,
  GBP: 0.78,
  XOF: 605.0,
  ZAR: 18.2,
};

export const STATUTORY_TAX_BY_CURRENCY: Record<string, string> = {
  GHS: "VAT 15% · NHIL 2.5% · GETFund 2.5%",
  NGN: "VAT 7.5%",
  KES: "VAT 16%",
  USD: "Zero-rated / Exempt (0%)",
  EUR: "Standard VAT 20%",
  GBP: "Standard VAT 20%",
  ZAR: "VAT 15%",
  XOF: "TVA 18%",
};

export function getStatutoryTax(
  currencyCode: string,
  fallbackTax = "Standard 0% / Tax exempt",
): string {
  return STATUTORY_TAX_BY_CURRENCY[currencyCode] ?? fallbackTax;
}


export interface ExchangeRateSummary {
  isDomestic: boolean;
  rateBadge: string;
  title: string;
  description: string;
}

/**
 * Derives an indicative benchmark rate and regional settlement guidance
 * between the merchant's operating currency and the country's domestic legal tender.
 */
export function getExchangeRateSummary(
  currencyCode: string,
  localCurrencyCode: string,
  region?: string,
  countryName?: string,
): ExchangeRateSummary {
  const isDomestic = currencyCode === localCurrencyCode;
  const fromRate = USD_EXCHANGE_BENCHMARKS[currencyCode] ?? 1.0;
  const toRate = USD_EXCHANGE_BENCHMARKS[localCurrencyCode] ?? 1.0;

  if (isDomestic) {
    const usdToLocal = toRate / (USD_EXCHANGE_BENCHMARKS.USD ?? 1.0);
    const localSymbol = CURRENCY_SYMBOLS[localCurrencyCode] ?? localCurrencyCode;
    const rateBadge =
      localCurrencyCode === "USD"
        ? "€1.00 EUR ≈ $1.09 USD"
        : `$1.00 USD ≈ ${localSymbol}${usdToLocal.toFixed(2)} ${localCurrencyCode}`;

    return {
      isDomestic: true,
      rateBadge,
      title: region ? `Domestic currency · ${region}` : `Domestic currency · ${countryName || "Local"}`,
      description: `Native ${localCurrencyCode}. No foreign exchange conversion fees on local mobile money (MoMo) or cash settlements.`,
    };
  }

  // Foreign currency chosen
  const directRate = toRate / fromRate;
  const fromSymbol = CURRENCY_SYMBOLS[currencyCode] ?? currencyCode;
  const toSymbol = CURRENCY_SYMBOLS[localCurrencyCode] ?? localCurrencyCode;

  let rateBadge = "";
  if (directRate >= 100) {
    rateBadge = `1 ${currencyCode} ≈ ${toSymbol}${directRate.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })} ${localCurrencyCode}`;
  } else if (directRate >= 1) {
    rateBadge = `1 ${currencyCode} ≈ ${toSymbol}${directRate.toFixed(2)} ${localCurrencyCode}`;
  } else {
    rateBadge = `1 ${localCurrencyCode} ≈ ${fromSymbol}${(1 / directRate).toFixed(2)} ${currencyCode}`;
  }

  return {
    isDomestic: false,
    rateBadge,
    title: region ? `Exchange rate · ${region} (${countryName})` : `Exchange rate · ${countryName || "Local"}`,
    description: `Shop operates in ${currencyCode}. Local payments and tax records in ${region || countryName || "your region"} settle in ${localCurrencyCode} at benchmark rates.`,
  };
}
