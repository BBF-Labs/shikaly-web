"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { PasskeyEnrollModal, StoreSetupForm } from "@/components/auth";
import { useIsHydrated } from "@/hooks/use-is-hydrated";
import { useProfileQuery, useRegisterPasskeyMutation } from "@/hooks/use-profile";
import {
  useCountriesQuery,
  useCurrenciesQuery,
  useGeoDetectQuery,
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

/** The backend's field names, mapped onto the form's. */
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

/** Sign-up step 3: the store's baseline. Saving it unlocks the dashboard. */
export default function StoreSetupPage() {
  const router = useRouter();
  const hydrated = useIsHydrated();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const businessId = useScopeStore((state) => state.businessId);
  const businesses = useBusinessesQuery(hydrated && isAuthenticated);
  const profile = useProfileQuery(hydrated && isAuthenticated);
  const countries = useCountriesQuery();
  const currencies = useCurrenciesQuery();
  const geo = useGeoDetectQuery();
  const save = useSaveStoreSetupMutation();

  const detectedCountry = geo.data?.detected_country.code ?? ONBOARDING.DEFAULT_COUNTRY;
  const [chosenCountry, setChosenCountry] = useState<string | null>(null);
  const [showPasskeyModal, setShowPasskeyModal] = useState(false);
  const registerPasskey = useRegisterPasskeyMutation();
  const countryCode = chosenCountry ?? detectedCountry;
  const regions = useRegionsQuery(countryCode);

  useEffect(() => {
    if (hydrated && !isAuthenticated) router.replace(ROUTES.SIGN_IN);
  }, [hydrated, isAuthenticated, router]);

  const business =
    businesses.data?.find((item) => item.id === businessId) ?? businesses.data?.[0] ?? null;

  const { error, fieldErrors } = useMemo(() => {
    if (!save.error) return { error: null, fieldErrors: undefined };
    const fieldErrors: Partial<Record<keyof StoreSetupValues, string>> = {};
    for (const [key, messages] of Object.entries(getFieldErrors(save.error) ?? {})) {
      const field = FIELD_NAMES[key];
      if (field && messages[0]) fieldErrors[field] = messages[0];
    }
    // A rejected field already says what's wrong next to it; the banner is for everything else.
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
          country_code: values.countryCode,
          currency: values.currency || country?.currency || ONBOARDING.DEFAULT_CURRENCY,
          business_code: businessCode,
          category: values.category,
          phone: phoneDigits ? `${country?.dial_code ?? ""}${phoneDigits}` : null,
          email: values.email?.trim() || null,
          city: values.city?.trim() || null,
          staff_size: values.staffSize || "1-5",
          tax_pricing_mode: values.taxPricingMode,
          payment_collection_mode: values.paymentCollectionMode,
          payment_provider: values.paymentCollectionMode === "integrated" ? values.paymentProvider : null,
          main_branch: {
            region: values.region,
            city: values.city?.trim() || null,
            digital_address: values.digitalAddress || null,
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

  const detectedCountryObj = countries.data?.find((item) => item.code === countryCode);

  return (
    <>
      <StoreSetupForm
        businessName={business?.name ?? "MedPlus Pharmacy"}
        countries={countries.data ?? []}
        countriesLoading={countries.isLoading}
        currencies={currencies.data ?? []}
        currenciesLoading={currencies.isLoading}
        regions={regions.data?.regions ?? []}
        regionsLoading={regions.isLoading}
        currency={geo.data && countryCode === detectedCountry ? geo.data.currency : null}
        userEmail={profile.data?.email ?? null}
        userPhone={profile.data?.phone ?? null}
        defaultValues={{
          countryCode: detectedCountry,
          currency:
            geo.data && countryCode === detectedCountry
              ? geo.data.currency.code
              : (detectedCountryObj?.currency ?? ONBOARDING.DEFAULT_CURRENCY),
          businessName: business?.name ?? "MedPlus Pharmacy",
          businessCode: slugifyBusinessCode(business?.name ?? ""),
          email: profile.data?.email ?? "",
          phone: profile.data?.phone
            ? toNationalPhone(profile.data.phone, detectedCountryObj?.dial_code ?? "+233")
            : "",
          staffSize: "1-5",
          taxPricingMode: "exclusive",
          paymentCollectionMode: "manual",
          paymentProvider: "paystack",
        }}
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
