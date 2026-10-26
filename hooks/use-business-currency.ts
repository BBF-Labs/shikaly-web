"use client";

import { useCallback, useMemo } from "react";

import { useCurrenciesQuery } from "@/hooks/use-reference";
import { useCurrentMembership } from "@/hooks/use-tenancy";
import { currencyExponent, formatMoney, formatMoneyAmount, formatMoneyShort, formatSignedMoney, parseMoney } from "@/lib";

const FULL_UNTIL_MAJOR = 100_000;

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
  const formatShort = useCallback((minor: number | null | undefined) => formatMoneyShort(minor, currency, exponent), [currency, exponent]);
  const formatTile = useCallback(
    (minor: number | null | undefined) =>
      Math.abs(minor ?? 0) >= FULL_UNTIL_MAJOR * 10 ** exponent ? formatMoneyShort(minor, currency, exponent) : formatMoney(minor, currency, exponent),
    [currency, exponent],
  );
  const parse = useCallback((text: string) => parseMoney(text, currency, exponent), [currency, exponent]);

  return { currency, exponent, ready: currency !== null, format, formatAmount, formatSigned, formatShort, formatTile, parse };
}
