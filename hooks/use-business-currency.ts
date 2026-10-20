"use client";

import { useCallback, useMemo } from "react";

import { useCurrenciesQuery } from "@/hooks/use-reference";
import { useCurrentMembership } from "@/hooks/use-tenancy";
import { currencyExponent, formatMoney, formatMoneyAmount, formatSignedMoney, parseMoney } from "@/lib";

export function useBusinessCurrency() {
  const { membership } = useCurrentMembership();
  const currencies = useCurrenciesQuery();
  const currency = membership?.currency ?? null;

  const exponent = useMemo(() => {
    const declared = currencies.data?.find((item) => item.code === currency)?.decimals;
    return typeof declared === "number" ? declared : currencyExponent(currency);
  }, [currencies.data, currency]);

  const format = useCallback((minor: number | null | undefined) => formatMoney(minor, currency, exponent), [currency, exponent]);
  const formatAmount = useCallback(
    (minor: number | null | undefined) => formatMoneyAmount(minor, currency, exponent),
    [currency, exponent],
  );
  const formatSigned = useCallback(
    (minor: number | null | undefined) => formatSignedMoney(minor, currency, exponent),
    [currency, exponent],
  );
  const parse = useCallback((text: string) => parseMoney(text, currency, exponent), [currency, exponent]);

  return { currency, exponent, ready: currency !== null, format, formatAmount, formatSigned, parse };
}
