import { z } from "zod";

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

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your name"),
  businessName: z.string().trim().min(2, "Enter your business name"),
  identifier: identifierSchema,
  password: passwordSchema,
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
