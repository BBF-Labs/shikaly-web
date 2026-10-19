"use client";

import { LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { PasskeyEnrollModal, StoreSetupForm } from "@/components/auth";
import { useIsHydrated } from "@/hooks/use-is-hydrated";
import { useProfileQuery, useRegisterPasskeyMutation } from "@/hooks/use-profile";
import {
  useCategoriesQuery,
  useCountriesQuery,
  useCurrenciesQuery,
  useGeoDetectQuery,
  usePaymentModesQuery,
  usePaymentProvidersQuery,
  useRegionsQuery,
} from "@/hooks/use-reference";
import { useBusinessesQuery, useSaveStoreSetupMutation } from "@/hooks/use-tenancy";
import {
  browserSupportsWebAuthn,
  describeRequestError,
  getFieldErrors,
  ONBOARDING,
  PasskeyError,
  ROUTES,
  slugifyBusinessCode,
  toNationalPhone,
  useAuthStore,
  userAgentLabel,
  useScopeStore,
  type StoreSetupValues,
} from "@/lib";

const FIELD_NAMES: Record<string, keyof StoreSetupValues> = {
  country_code: "countryCode",
  currency: "currency",
  business_code: "businessCode",
  category: "category",
  phone: "phone",
  email: "email",
  city: "city",
  staff_size: "staffSize",
  tax_pricing_mode: "taxPricingMode",
  payment_collection_mode: "paymentCollectionMode",
  payment_provider: "paymentProvider",
  "main_branch.region": "region",
  "main_branch.city": "city",
  "main_branch.digital_address": "digitalAddress",
};

export default function StoreSetupPage() {
  const router = useRouter();
  const hydrated = useIsHydrated();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const businessId = useScopeStore((state) => state.businessId);
  const setBusinessId = useScopeStore((state) => state.setBusinessId);
  const businesses = useBusinessesQuery(hydrated && isAuthenticated);
  const profile = useProfileQuery(hydrated && isAuthenticated);
  const countries = useCountriesQuery();
  const currencies = useCurrenciesQuery();
  const categories = useCategoriesQuery();
  const paymentModes = usePaymentModesQuery();
  const geo = useGeoDetectQuery();
  const save = useSaveStoreSetupMutation();

  const detectedCountry = geo.data?.detected_country.code ?? ONBOARDING.DEFAULT_COUNTRY;
  const [chosenCountry, setChosenCountry] = useState<string | null>(null);
  const [showPasskeyModal, setShowPasskeyModal] = useState(false);
  const registerPasskey = useRegisterPasskeyMutation();
  const countryCode = chosenCountry ?? detectedCountry;
  const regions = useRegionsQuery(countryCode);
  const paymentProviders = usePaymentProvidersQuery(countryCode);

  useEffect(() => {
    if (hydrated && !isAuthenticated) {
      router.replace(ROUTES.SIGN_IN);
    }
  }, [hydrated, isAuthenticated, router]);

  const business =
    businesses.data?.find((item) => item.id === businessId) ?? businesses.data?.[0] ?? null;

  useEffect(() => {
    if (!businessId && business?.id) {
      setBusinessId(business.id);
    }
  }, [businessId, business?.id, setBusinessId]);

  useEffect(() => {
    if (business?.setup_complete) {
      router.replace(ROUTES.DASHBOARD);
    }
  }, [business?.setup_complete, router]);

  const { error, fieldErrors } = useMemo(() => {
    if (!save.error) return { error: null, fieldErrors: undefined };
    const fieldErrors: Partial<Record<keyof StoreSetupValues, string>> = {};
    for (const [key, messages] of Object.entries(getFieldErrors(save.error) ?? {})) {
      const field = FIELD_NAMES[key];
      if (field && messages[0]) fieldErrors[field] = messages[0];
    }
    const explained = Object.keys(fieldErrors).length > 0;
    return {
      error: explained
        ? null
        : { title: "We couldn't save your store", messages: [describeRequestError(save.error)] },
      fieldErrors,
    };
  }, [save.error]);

  const handleEnrollPasskey = async () => {
    try {
      const deviceName = userAgentLabel(typeof navigator !== "undefined" ? navigator.userAgent : null);
      await registerPasskey.mutateAsync(deviceName);
      toast.success("Passkey saved! You can now sign in in one tap.");
      setShowPasskeyModal(false);
      router.replace(ROUTES.DASHBOARD);
    } catch (caught) {
      if (caught instanceof PasskeyError) {
        if (caught.reason === "cancelled") {
          toast.info("Passkey setup was cancelled.");
        } else {
          toast.error(caught.message);
        }
      } else {
        toast.error("Couldn't create the passkey. You can set it up anytime in profile settings.");
      }
    }
  };

  const handleSkipPasskey = () => {
    setShowPasskeyModal(false);
    router.replace(ROUTES.DASHBOARD);
  };

  const handleSubmit = (values: StoreSetupValues) => {
    if (!business) return;
    const country = countries.data?.find((item) => item.code === values.countryCode);
    const phoneDigits = values.phone ? values.phone.replace(/\D/g, "").replace(/^0/, "") : "";
    const rawCode = (values.businessCode || "").trim().toUpperCase().replace(/^SHKLY-?/i, "");
    const businessCode = rawCode ? `SHKLY-${rawCode}` : "";
    save.mutate(
      {
        businessId: business.id,
        body: {
          name: values.businessName?.trim() || business.name,
          country_code: values.countryCode,
          currency: values.currency || country?.currency || ONBOARDING.DEFAULT_CURRENCY,
          business_code: businessCode,
          category: values.category,
          phone: phoneDigits ? `${country?.dial_code ?? ""}${phoneDigits}` : null,
          email: values.email?.trim() || null,
          city: values.city?.trim() || null,
          region: values.region || null,
          staff_size: values.staffSize || "1-5",
          tax_pricing_mode: values.taxPricingMode,
          payment_collection_mode: values.paymentCollectionMode,
          payment_provider: values.paymentCollectionMode === "integrated" ? values.paymentProvider : null,
          vat_registered: values.vatRegistered,
          main_branch: {
            name: values.mainBranchName?.trim() || `${values.businessName?.trim() || business.name} Main Branch`,
            region: values.region,
            city: values.city?.trim() || null,
            digital_address: values.digitalAddress || null,
            phone: phoneDigits ? `${country?.dial_code ?? ""}${phoneDigits}` : null,
            email: values.email?.trim() || null,
          },
        },
      },
      {
        onSuccess: () => {
          toast.success("Your store is ready. Start selling whenever you like.");
          if (browserSupportsWebAuthn()) {
            setShowPasskeyModal(true);
          } else {
            router.replace(ROUTES.DASHBOARD);
          }
        },
      },
    );
  };

  if (!hydrated || !isAuthenticated || businesses.isLoading || profile.isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-sand-light dark:bg-background">
        <LoaderCircle className="size-8 animate-spin text-forest dark:text-mint" />
      </div>
    );
  }

  if (!business) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-sand-light p-6 text-center dark:bg-background">
        <h2 className="text-xl font-bold tracking-tight text-ink dark:text-foreground">
          No business found
        </h2>
        <p className="max-w-md text-sm text-ink-muted dark:text-muted-foreground">
          We couldn&apos;t locate a business linked to your account. Please sign in again or contact support.
        </p>
        <button
          onClick={() => router.replace(ROUTES.SIGN_IN)}
          className="rounded-lg border-[1.5px] border-ink bg-forest px-4 py-2 text-sm font-semibold text-sand-light shadow-[3px_3px_0_var(--ink)] transition-transform hover:-translate-y-0.5 active:translate-y-0"
        >
          Back to sign in
        </button>
      </div>
    );
  }

  const detectedCountryObj = countries.data?.find((item) => item.code === countryCode);

  const defaultValues: Partial<StoreSetupValues> = {
    countryCode: business.country_code || detectedCountry,
    currency:
      business.currency ||
      (geo.data && countryCode === detectedCountry
        ? geo.data.currency.code
        : (detectedCountryObj?.currency ?? ONBOARDING.DEFAULT_CURRENCY)),
    businessName: business.name,
    businessCode: business.business_code
      ? business.business_code.replace(/^SHKLY-?/i, "")
      : slugifyBusinessCode(business.name),
    email: business.email || profile.data?.email || "",
    phone: business.phone
      ? toNationalPhone(business.phone, detectedCountryObj?.dial_code ?? "+233")
      : profile.data?.phone
        ? toNationalPhone(profile.data.phone, detectedCountryObj?.dial_code ?? "+233")
        : "",
    mainBranchName: `${business.name} Main Branch`,
    staffSize: "1-5",
    taxPricingMode: (business.tax_pricing_mode as "exclusive" | "inclusive") || "exclusive",
    paymentCollectionMode: (business.payment_collection_mode as "manual" | "integrated") || "manual",
    paymentProvider: "paystack",
  };

  return (
    <>
      <StoreSetupForm
        businessName={business.name}
        countries={countries.data ?? []}
        countriesLoading={countries.isLoading}
        currencies={currencies.data ?? []}
        currenciesLoading={currencies.isLoading}
        regions={regions.data?.regions ?? []}
        regionsLoading={regions.isLoading}
        categories={categories.data ?? []}
        categoriesLoading={categories.isLoading}
        paymentModes={paymentModes.data ?? []}
        paymentModesLoading={paymentModes.isLoading}
        paymentProviders={paymentProviders.data ?? []}
        paymentProvidersLoading={paymentProviders.isLoading}
        currency={geo.data && countryCode === detectedCountry ? geo.data.currency : null}
        userEmail={profile.data?.email ?? null}
        userPhone={profile.data?.phone ?? null}
        defaultValues={defaultValues}
        countryDetected={!!geo.data?.is_edge_detected && chosenCountry === null}
        onCountryChange={setChosenCountry}
        onSubmit={handleSubmit}
        pending={save.isPending}
        error={error}
        fieldErrors={fieldErrors}
      />
      <PasskeyEnrollModal
        open={showPasskeyModal}
        onOpenChange={(open) => {
          if (!open) handleSkipPasskey();
        }}
        onEnroll={handleEnrollPasskey}
        onSkip={handleSkipPasskey}
        pending={registerPasskey.isPending}
        title="Your store is ready! Speed up sign-in?"
        description="Skip typing passwords each morning. Secure your store account and sign in in one tap with Touch ID, Face ID, or Windows Hello."
        confirmText="Set up passkey"
        cancelText="Skip to dashboard"
      />
    </>
  );
}
