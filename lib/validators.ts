import { z } from "zod";

import { PAYOUTS } from "./constants";

export type TMfaFactor = "totp" | "recovery_code" | "sms" | "passkey";

export const emailSchema = z
  .string()
  .trim()
  .min(1, "Email is required")
  .email("Enter a valid email address");

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Za-z]/, "Password must contain at least one letter")
  .regex(/[0-9]/, "Password must contain at least one number");

export const PHONE_REGEX = /^\+?[0-9()\-.\s]{7,20}$/;

export const waitlistSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name"),
  email: emailSchema,
  phone: z
    .string()
    .trim()
    .refine(isPhoneNumber, {
      message: "Please enter a valid phone number",
    }),
  businessName: z.string().trim().min(2, "Please enter your business name"),
  businessType: z.enum([
    "retail",
    "supermarket",
    "pharmacy",
    "wholesale",
    "restaurant",
    "electronics",
    "other",
  ]),
  branchesCount: z.enum(["1", "2-5", "6-20", "20+"]),
  city: z.string().trim().min(2, "Please enter your city / location"),
});

export type WaitlistValues = z.infer<typeof waitlistSchema>;

/** True when the value reads as a phone number: digits with the usual separators, 7+ digits. */
export function isPhoneNumber(value: string): boolean {
  return PHONE_REGEX.test(value) && value.replace(/\D/g, "").length >= 7;
}

/** One field that takes an email address or a phone number (sign-in and sign-up). */
export const identifierSchema = z
  .string()
  .trim()
  .min(1, "Enter your email or phone number")
  .refine((value) => z.email().safeParse(value).success || isPhoneNumber(value), {
    message: "Enter a valid email address or phone number",
  });

export const loginSchema = z.object({
  identifier: identifierSchema,
  password: z.string().min(1, "Password is required"),
});
export type LoginValues = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your full name"),
    businessName: z.string().trim().min(2, "Enter your business name").optional().or(z.literal("")),
    email: emailSchema,
    phone: z.string().trim().refine(isPhoneNumber, { message: "Enter a valid phone number" }),
    password: passwordSchema,
    passwordConfirmation: z.string().min(1, "Type your password again"),
  })
  .refine((values) => values.password === values.passwordConfirmation, {
    path: ["passwordConfirmation"],
    message: "The two passwords don't match",
  });
export type RegisterValues = z.infer<typeof registerSchema>;

/** A one-time backup code, as printed: letters and digits, optionally split by dashes or spaces. */
export const recoveryCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9](?:[A-Za-z0-9 -]{6,22})[A-Za-z0-9]$/, "Enter one of your backup codes"),
});
export type RecoveryCodeValues = z.infer<typeof recoveryCodeSchema>;

export type TPasswordStrength = 0 | 1 | 2 | 3;

export const PASSWORD_STRENGTH_LABELS: Record<TPasswordStrength, string> = {
  0: "",
  1: "Weak password",
  2: "Good password",
  3: "Strong password",
};

/**
 * A rough 0-3 score for the sign-up meter: 0 empty, 1 fails `passwordSchema`, 2 passes it, 3 passes
 * it with 12+ characters and mixed case or a symbol. A hint for the person typing, not a gate.
 */
export function scorePassword(password: string): TPasswordStrength {
  if (!password) return 0;
  if (!passwordSchema.safeParse(password).success) return 1;
  const varied = /[a-z]/.test(password) && /[A-Z]/.test(password);
  const symbol = /[^A-Za-z0-9]/.test(password);
  return password.length >= 12 && (varied || symbol) ? 3 : 2;
}

export const otpSchema = z.object({
  code: z
    .string()
    .length(6, "Enter the 6-digit code")
    .regex(/^\d{6}$/, "Code must contain only numbers"),
});
export type OtpValues = z.infer<typeof otpSchema>;

const SUPPORTED_MFA_FACTORS: readonly TMfaFactor[] = [
  "totp",
  "recovery_code",
  "sms",
  "passkey",
];

export function parseAvailableFactors(
  raw: string | readonly string[] | null | undefined,
): TMfaFactor[] {
  if (!raw) return [];
  const values = typeof raw === "string" ? raw.split(/[\s,]+/) : raw;
  return values.filter((value): value is TMfaFactor =>
    SUPPORTED_MFA_FACTORS.includes(value as TMfaFactor),
  );
}

/** A business code: 3-20 capital letters, digits or dashes, not starting or ending with a dash. */
export const BUSINESS_CODE_REGEX = /^[A-Z0-9](?:[A-Z0-9-]{1,18})[A-Z0-9]$/;

/** Suggests a business code from the business name: "Med Plus Pharmacy" → "MEDPLUS". */
export function slugifyBusinessCode(name: string): string {
  const words = name
    .normalize("NFKD")
    .replace(/[^A-Za-z0-9\s]/g, "")
    .toUpperCase()
    .split(/\s+/)
    .filter(Boolean);
  const generic = new Set(["LTD", "LIMITED", "ENTERPRISE", "ENTERPRISES", "VENTURES", "COMPANY", "CO"]);
  const kept = words.filter((word) => !generic.has(word));
  return (kept.length > 0 ? kept : words).slice(0, 2).join("").slice(0, 20);
}

/**
 * National phone rules per country, keyed by ISO code: how many digits follow the dial code. The
 * reference API doesn't publish these yet; a country missing here falls back to 7-15 digits.
 */
export const PHONE_RULES: Record<string, { digits: number; example: string }> = {
  GH: { digits: 9, example: "24 123 4567" },
  NG: { digits: 10, example: "803 123 4567" },
  KE: { digits: 9, example: "712 345 678" },
};

/** True when `value` is a valid national number for `countryCode` (a leading 0 is allowed). */
export function isNationalPhone(value: string, countryCode: string): boolean {
  const digits = value.replace(/\D/g, "").replace(/^0/, "");
  const rule = PHONE_RULES[countryCode];
  return rule ? digits.length === rule.digits : digits.length >= 7 && digits.length <= 15;
}

/** Strips country dial code or leading symbols from a phone string to get the national number. */
export function toNationalPhone(phone: string | null | undefined, dialCode?: string | null): string {
  if (!phone) return "";
  const cleaned = phone.trim();
  if (dialCode) {
    const rawDial = dialCode.replace(/\D/g, "");
    if (cleaned.startsWith(`+${rawDial}`)) {
      return cleaned.slice(rawDial.length + 1).trim();
    }
    if (cleaned.startsWith(rawDial)) {
      return cleaned.slice(rawDial.length).trim();
    }
  }
  return cleaned.replace(/^\+/, "");
}

export const STAFF_SIZES = [
  { value: "1-5", label: "1–5 staff", hint: "Single counter / solo owner" },
  { value: "6-20", label: "6–20 staff", hint: "Shift cashiers & floor staff" },
  { value: "21-50", label: "21–50 staff", hint: "Multi-counter retail" },
  { value: "50+", label: "50+ staff", hint: "Multi-branch enterprise" },
] as const;

export const TAX_PRICING_MODES = [
  {
    value: "exclusive",
    label: "Exclusive of tax",
    description: "Taxes calculated and added at checkout.",
  },
  {
    value: "inclusive",
    label: "Inclusive of tax",
    description: "Shelf price includes statutory taxes.",
  },
] as const;

export const PAYMENT_COLLECTION_MODES = [
  {
    value: "manual",
    label: "Manual collection",
    description: "Cash & external MoMo prompts with zero setup wait.",
  },
  {
    value: "integrated",
    label: "Integrated payments",
    description: "Automated card & MoMo settlement linked to preferred payment provider.",
  },
] as const;

export const PAYMENT_PROVIDERS = [
  {
    value: "paystack",
    label: "Paystack",
    hint: "Automated cards & MoMo settlement across West & East Africa",
  },
  {
    value: "hubtel",
    label: "Hubtel",
    hint: "Direct Ghana Mobile Money & bank settlement rails",
  },
  {
    value: "korba",
    label: "Korba",
    hint: "Ghana Mobile Money, GH-Link & bank collection rails",
  },
  {
    value: "flutterwave",
    label: "Flutterwave",
    hint: "Pan-African card, MoMo & virtual accounts",
  },
  {
    value: "stripe",
    label: "Stripe",
    hint: "Global credit cards & Apple Pay",
  },
] as const;

/** Store setup: the sign-up's third step. `digitalAddressPattern` comes from the country's record. */
export function storeSetupSchema(options: {
  countryCode: string;
  digitalAddressPattern?: string | null;
  optionalDigitalAddress?: boolean;
}) {
  const pattern = options.digitalAddressPattern ? new RegExp(options.digitalAddressPattern) : null;
  const addressValidator = options.digitalAddressPattern
    ? z.string().trim().toUpperCase()
    : z.string().trim();

  return z.object({
    countryCode: z.string().length(2, "Choose a country"),
    currency: z.string().min(1, "Choose a currency"),
    businessName: z.string().min(1, "Enter your business name").optional(),
    businessCode: z
      .string()
      .trim()
      .toUpperCase()
      .regex(BUSINESS_CODE_REGEX, "Use 3-20 letters, numbers or dashes"),
    category: z.string().min(1, "Choose what you sell"),
    region: z.string().min(1, "Choose the region of your main shop"),
    digitalAddress: options.optionalDigitalAddress
      ? addressValidator
          .optional()
          .nullable()
          .or(z.literal(""))
          .refine((value) => !value || !pattern || pattern.test(value), {
            message: options.digitalAddressPattern ? "Use the format GA-123-4567" : "Enter a valid address",
          })
      : addressValidator
          .min(1, options.digitalAddressPattern ? "Enter your digital address" : "Enter your store address")
          .refine((value) => !pattern || pattern.test(value), {
            message: options.digitalAddressPattern ? "Use the format GA-123-4567" : "Enter a valid address",
          }),
    city: z
      .string()
      .trim()
      .min(1, "Enter your city or town")
      .max(60, "Keep under 60 characters"),
    phone: z
      .string()
      .trim()
      .min(1, "Enter your shop phone number")
      .refine((value) => isNationalPhone(value, options.countryCode), {
        message: "Enter a valid phone number for this country",
      }),
    email: z
      .string()
      .trim()
      .min(1, "Enter your shop email")
      .email("Enter a valid email address"),
    mainBranchName: z.string().optional().nullable().or(z.literal("")),
    staffSize: z.string().min(1, "Choose staff size"),
    taxPricingMode: z.enum(["exclusive", "inclusive"]),
    paymentCollectionMode: z.enum(["manual", "integrated"]),
    paymentProvider: z.string().optional().nullable(),
    vatRegistered: z.boolean().optional(),
  });
}
export type StoreSetupValues = z.infer<ReturnType<typeof storeSetupSchema>>;

// ---------------------------------------------------------------------------
// Journey 4: Payouts verification & compliance
// ---------------------------------------------------------------------------

/** A Ghana Card (NIA) personal ID number: `GHA-`, 9 digits, `-`, a check digit. */
export const GHANA_CARD_REGEX = /^GHA-\d{9}-\d$/;

/** A GRA TIN: P (individual), C (company), G (government), Q or V, then 10 digits. */
export const GRA_TIN_REGEX = /^[PCGQV]\d{10}$/;

/** A Registrar-General (ORC) registration number: 1-3 letters (BN, CS, CG, PT…) then 6-12 digits. */
export const RGD_NUMBER_REGEX = /^[A-Z]{1,3}\d{6,12}$/;

/** A bank account number as the banks print it: 8-16 digits. */
export const BANK_ACCOUNT_REGEX = /^\d{8,16}$/;

const GHANA_CARD_PREFIX = "GHA";
const GHANA_CARD_DIGITS = 10;

/** True for a well-formed Ghana Card number (`GHA-123456789-0`). */
export function isGhanaCardNumber(value: string): boolean {
  return GHANA_CARD_REGEX.test(value.trim().toUpperCase());
}

/**
 * Formats a Ghana Card number as it's typed: upper-cases it, drops stray characters and puts the
 * dashes in, so "gha1234567890" becomes "GHA-123456789-0".
 */
export function formatGhanaCardInput(raw: string): string {
  const upper = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const digits = upper.replace(/\D/g, "").slice(0, GHANA_CARD_DIGITS);
  if (!digits) return GHANA_CARD_PREFIX.startsWith(upper) ? upper : "";
  const body = digits.slice(0, GHANA_CARD_DIGITS - 1);
  const check = digits.slice(GHANA_CARD_DIGITS - 1);
  return `${GHANA_CARD_PREFIX}-${body}${check ? `-${check}` : ""}`;
}

/** True for a GRA TIN, or a Ghana Card number (an individual's TIN since 2021). */
export function isGraTin(value: string): boolean {
  const normalized = value.trim().toUpperCase();
  return GRA_TIN_REGEX.test(normalized) || GHANA_CARD_REGEX.test(normalized);
}

/** True for a Registrar-General registration number such as `CS123456789` or `BN004512398`. */
export function isRgdNumber(value: string): boolean {
  return RGD_NUMBER_REGEX.test(value.trim().toUpperCase().replace(/[\s-]/g, ""));
}

/** The combined ownership of a list of directors, in whole percent. */
export function ownershipTotal(directors: { ownershipPercent: number }[]): number {
  return directors.reduce(
    (sum, director) => sum + (Number.isFinite(director.ownershipPercent) ? director.ownershipPercent : 0),
    0,
  );
}

/** Why a verification document can't be uploaded (wrong type, too big), or null when it can. */
export function validateUploadFile(file: { type: string; size: number }): string | null {
  if (!(PAYOUTS.UPLOAD_MIME_TYPES as readonly string[]).includes(file.type)) {
    return "Upload a JPG, PNG or PDF.";
  }
  if (file.size > PAYOUTS.MAX_UPLOAD_BYTES) {
    return `Keep it under ${Math.round(PAYOUTS.MAX_UPLOAD_BYTES / (1024 * 1024))} MB.`;
  }
  return null;
}

const REGISTRATION_TYPE_VALUES = ["sole_proprietorship", "partnership", "company"] as const;
const DIRECTOR_ROLE_VALUES = ["owner", "director", "partner", "shareholder"] as const;
const MOMO_NETWORK_VALUES = ["mtn", "telecel", "airteltigo", "at"] as const;

/** Verification step 1: the Registrar-General registration. */
export const businessRegistrationSchema = z.object({
  registrationType: z.enum(REGISTRATION_TYPE_VALUES, { message: "Choose how the business is registered" }),
  registrationNumber: z
    .string()
    .trim()
    .transform((value) => value.toUpperCase().replace(/[\s-]/g, ""))
    .refine(isRgdNumber, { message: "Use the number on your certificate, like CS123456789" }),
  certificateDocumentId: z.string().min(1, "Upload your registration certificate"),
});
export type BusinessRegistrationValues = z.input<typeof businessRegistrationSchema>;

/** Verification step 2: the GRA tax identity. */
export const taxDetailsSchema = z
  .object({
    tin: z
      .string()
      .trim()
      .transform((value) => value.toUpperCase())
      .refine(isGraTin, { message: "Enter an 11-character TIN like C0012345678, or a Ghana Card number" }),
    vatRegistered: z.boolean(),
    vatNumber: z
      .string()
      .trim()
      .transform((value) => value.toUpperCase()),
  })
  .superRefine((values, ctx) => {
    if (!values.vatRegistered) return;
    if (!values.vatNumber) {
      ctx.addIssue({ code: "custom", path: ["vatNumber"], message: "Enter your VAT number" });
    } else if (!isGraTin(values.vatNumber)) {
      ctx.addIssue({ code: "custom", path: ["vatNumber"], message: "Enter the VAT number on your GRA certificate" });
    }
  });
export type TaxDetailsValues = z.input<typeof taxDetailsSchema>;

/** One director, partner or owner. */
export const directorSchema = z.object({
  id: z.string().min(1),
  fullName: z.string().trim().min(2, "Enter their full name as it appears on the Ghana Card"),
  phone: z
    .string()
    .trim()
    .refine((value) => isNationalPhone(value, "GH"), { message: "Enter a valid Ghana phone number" }),
  role: z.enum(DIRECTOR_ROLE_VALUES, { message: "Choose their role" }),
  ownershipPercent: z
    .number({ message: "Enter a percentage from 0 to 100" })
    .int("Use a whole number")
    .min(0, "Enter a percentage from 0 to 100")
    .max(100, "Enter a percentage from 0 to 100"),
  ghanaCardNumber: z
    .string()
    .trim()
    .transform((value) => value.toUpperCase())
    .refine(isGhanaCardNumber, { message: "Use the format GHA-123456789-0" }),
  ghanaCardFrontDocumentId: z.string().min(1, "Upload the front of the card"),
  ghanaCardBackDocumentId: z.string().min(1, "Upload the back of the card"),
});
export type DirectorValues = z.input<typeof directorSchema>;

/** Verification step 3: one or more people, owning no more than 100% between them. */
export const directorsSchema = z
  .object({
    directors: z
      .array(directorSchema)
      .min(1, "Add at least one director or owner")
      .max(PAYOUTS.MAX_DIRECTORS, `Add up to ${PAYOUTS.MAX_DIRECTORS} people`),
  })
  .superRefine((values, ctx) => {
    const total = ownershipTotal(values.directors);
    if (total > 100) {
      ctx.addIssue({
        code: "custom",
        path: ["directors"],
        message: `Ownership adds up to ${total}%. It can't be more than 100%.`,
      });
    }
    const seen = new Set<string>();
    values.directors.forEach((director, index) => {
      if (seen.has(director.ghanaCardNumber)) {
        ctx.addIssue({
          code: "custom",
          path: ["directors", index, "ghanaCardNumber"],
          message: "This Ghana Card is already on the list",
        });
      }
      seen.add(director.ghanaCardNumber);
    });
  });
export type DirectorsValues = z.input<typeof directorsSchema>;

/** Verification step 4: the bank account or MoMo wallet payouts settle into. */
export const settlementAccountSchema = z
  .object({
    method: z.enum(["bank", "momo"]),
    bankCode: z.string(),
    momoNetwork: z.union([z.enum(MOMO_NETWORK_VALUES), z.literal("")]),
    accountNumber: z
      .string()
      .trim()
      .transform((value) => value.replace(/[\s-]/g, "")),
    accountName: z.string().trim().min(2, "Enter the name on the account"),
  })
  .superRefine((values, ctx) => {
    if (values.method === "bank") {
      if (!values.bankCode) ctx.addIssue({ code: "custom", path: ["bankCode"], message: "Choose your bank" });
      if (!BANK_ACCOUNT_REGEX.test(values.accountNumber)) {
        ctx.addIssue({ code: "custom", path: ["accountNumber"], message: "Enter the 8-16 digit account number" });
      }
      return;
    }
    if (!values.momoNetwork) {
      ctx.addIssue({ code: "custom", path: ["momoNetwork"], message: "Choose the MoMo network" });
    }
    if (!isNationalPhone(values.accountNumber, "GH")) {
      ctx.addIssue({
        code: "custom",
        path: ["accountNumber"],
        message: "Enter the 10-digit wallet number, like 024 123 4567",
      });
    }
  });
export type SettlementAccountValues = z.input<typeof settlementAccountSchema>;

