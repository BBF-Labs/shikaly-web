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
    .refine((v) => PHONE_REGEX.test(v) && v.replace(/\D/g, "").length >= 7, {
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

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required"),
});
export type LoginValues = z.infer<typeof loginSchema>;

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
  raw: string | TMfaFactor[] | null | undefined,
): TMfaFactor[] {
  if (!raw) return [];
  const values = Array.isArray(raw) ? raw : raw.split(/[\s,]+/);
  return values.filter((value): value is TMfaFactor =>
    SUPPORTED_MFA_FACTORS.includes(value as TMfaFactor),
  );
}
