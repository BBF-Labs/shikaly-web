import { compare as bcryptCompare } from "bcryptjs";
import { argon2Verify } from "hash-wasm";

import type {
  IAuthority,
  IBranch,
  IBusinessMembership,
  IOfflinePinVerifier,
  IProfile,
  ITillIdentity,
  ITillStoredSection,
  TMembershipRole,
} from "@/interface";

/**
 * Offline PIN sign-in on a paired till. The staff section carries each member's server PIN hash, checked
 * here (argon2id or bcrypt); after a success this till keeps its own verifier, also made at an online
 * sign-in here: PBKDF2-SHA256(pin, salt = the device's `offline_salt` + phone E.164), via WebCrypto.
 */
export const OFFLINE_PIN_ITERATIONS = 310_000;

/** How long a till may go without reaching the server before offline sign-in stops (`offline_hours`). */
export const DEFAULT_OFFLINE_HOURS = 12;

/** The same limits the server applies to online PINs (`iam.pin`): 5 wrong PINs lock that phone for 15 minutes. */
export const OFFLINE_PIN_LOCKOUT = {
  MAX_ATTEMPTS: 5,
  LOCKOUT_SECONDS: 15 * 60,
} as const;

const encoder = new TextEncoder();

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

export async function deriveOfflinePinHash(
  pin: string,
  offlineSalt: string,
  phone: string,
  iterations: number = OFFLINE_PIN_ITERATIONS,
): Promise<string> {
  const key = await crypto.subtle.importKey("raw", encoder.encode(pin), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: encoder.encode(`${offlineSalt}${phone}`), iterations },
    key,
    256,
  );
  return toBase64(new Uint8Array(bits));
}

export async function createOfflinePinVerifier({
  pin,
  offlineSalt,
  phone,
  userId,
  name,
  authorities,
  now,
}: {
  pin: string;
  offlineSalt: string;
  phone: string;
  userId: string;
  name: string;
  authorities: IAuthority[];
  now: string;
}): Promise<IOfflinePinVerifier> {
  return {
    phone,
    user_id: userId,
    name,
    authorities,
    hash: await deriveOfflinePinHash(pin, offlineSalt, phone),
    iterations: OFFLINE_PIN_ITERATIONS,
    saved_at: now,
  };
}

function sameText(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let index = 0; index < a.length; index += 1) diff |= a.charCodeAt(index) ^ b.charCodeAt(index);
  return diff === 0;
}

export async function verifyOfflinePin(verifier: IOfflinePinVerifier, pin: string, offlineSalt: string): Promise<boolean> {
  const hash = await deriveOfflinePinHash(pin, offlineSalt, verifier.phone, verifier.iterations);
  return sameText(hash, verifier.hash);
}

function readString(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

/** The device's `offline_salt`, from the pairing or any bootstrap section that carries it. */
export function resolveOfflineSalt(identitySalt: string | null | undefined, sections: readonly ITillStoredSection[]): string | null {
  for (const section of sections) {
    const salt = readString(section.data?.offline_salt);
    if (salt) return salt;
  }
  return readString(identitySalt);
}

/** The business's `offline_hours` from the settings section, else the default. */
export function resolveOfflineHours(sections: readonly ITillStoredSection[]): number {
  const settings = sections.find((section) => section.section === "settings_tax")?.data;
  const nested = settings?.payment_options as Record<string, unknown> | undefined;
  const value = settings?.offline_hours ?? nested?.offline_hours;
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : DEFAULT_OFFLINE_HOURS;
}

export interface IStaffLoginEntry {
  user_id: string;
  display_name: string;
  phone: string;
  pin_hash: string;
  authorities: IAuthority[];
}

export function staffLoginEntryFor(sections: readonly ITillStoredSection[], phone: string): IStaffLoginEntry | null {
  const staff = sections.find((section) => section.section === "staff_login")?.data?.staff;
  if (!Array.isArray(staff)) return null;
  const match = staff.find((member) => (member as { phone?: unknown })?.phone === phone) as Partial<IStaffLoginEntry> | undefined;
  if (!match || !readString(match.pin_hash) || !readString(match.user_id)) return null;
  return {
    user_id: match.user_id as string,
    display_name: readString(match.display_name) ?? "",
    phone,
    pin_hash: match.pin_hash as string,
    authorities: Array.isArray(match.authorities) ? match.authorities : [],
  };
}

export async function verifyServerPinHash(pin: string, pinHash: string): Promise<boolean> {
  try {
    if (pinHash.startsWith("$argon2")) return await argon2Verify({ password: pin, hash: pinHash });
    if (pinHash.startsWith("$2")) return await bcryptCompare(pin, pinHash.replace(/^\$2y\$/, "$2b$"));
  } catch {
    return false;
  }
  return false;
}

/** The staff member's authorities as the staff section lists them, matched by phone. */
export function staffAuthoritiesFor(sections: readonly ITillStoredSection[], phone: string): IAuthority[] {
  const staff = sections.find((section) => section.section === "staff_login")?.data?.staff;
  if (!Array.isArray(staff)) return [];
  const match = staff.find((member) => (member as { phone?: unknown })?.phone === phone) as
    | { authorities?: unknown }
    | undefined;
  return Array.isArray(match?.authorities) ? (match.authorities as IAuthority[]) : [];
}

/** Whether offline sign-in has run out: more than `offline_hours` since the till last reached the server. */
export function isOfflineSignInExpired(lastOnlineAt: string | null, offlineHours: number, nowMs: number): boolean {
  if (!lastOnlineAt) return true;
  const at = Date.parse(lastOnlineAt);
  if (Number.isNaN(at)) return true;
  return nowMs - at > offlineHours * 60 * 60 * 1000;
}

/** Wrong offline PINs per phone on this till. */
export type TOfflinePinFailures = Record<string, number>;

/** One more wrong PIN for this phone; at the limit the count resets and the phone locks. */
export function recordOfflinePinFailure(
  failures: TOfflinePinFailures,
  phone: string,
): { failures: TOfflinePinFailures; lockSeconds: number; attemptsRemaining: number } {
  const count = (failures[phone] ?? 0) + 1;
  if (count >= OFFLINE_PIN_LOCKOUT.MAX_ATTEMPTS) {
    const rest = Object.fromEntries(Object.entries(failures).filter(([key]) => key !== phone));
    return { failures: rest, lockSeconds: OFFLINE_PIN_LOCKOUT.LOCKOUT_SECONDS, attemptsRemaining: 0 };
  }
  return { failures: { ...failures, [phone]: count }, lockSeconds: 0, attemptsRemaining: OFFLINE_PIN_LOCKOUT.MAX_ATTEMPTS - count };
}

export function clearOfflinePinFailures(failures: TOfflinePinFailures, phone: string): TOfflinePinFailures {
  return Object.fromEntries(Object.entries(failures).filter(([key]) => key !== phone));
}

export const OFFLINE_SIGN_IN_COPY = {
  unknown: "This PIN is not set up for this till. Ask a manager to set your PIN, then reconnect once.",
  expired: "This till has been offline too long to sign in. Reconnect to the internet, then sign in.",
  noSalt: "This till needs to reconnect once before anyone can sign in offline.",
  notice: "This till is offline. Sign in with your PIN.",
  blocked: "You signed in while offline, so only sales are allowed. Refunds, voids and cash payouts wait until you sign in online.",
} as const;

export function wrongOfflinePinMessage(attemptsRemaining: number): string {
  return `Wrong PIN. ${attemptsRemaining} ${attemptsRemaining === 1 ? "try" : "tries"} left before this phone locks on this till.`;
}

const MEMBERSHIP_ROLES: readonly TMembershipRole[] = ["owner", "business_administrator", "manager", "cashier", "stock_clerk"];

function sectionData(sections: readonly ITillStoredSection[], name: ITillStoredSection["section"]): Record<string, unknown> {
  return sections.find((section) => section.section === name)?.data ?? {};
}

/**
 * What the POS reads from the network, rebuilt from the till's own bootstrap for a cashier who
 * signed in offline: their profile (name and authorities from the verifier), the business
 * membership and the till's branch.
 */
export function buildOfflineSessionData(
  identity: ITillIdentity,
  sections: readonly ITillStoredSection[],
  verifier: IOfflinePinVerifier,
): { profile: IProfile; membership: IBusinessMembership; branch: IBranch } {
  const settings = sectionData(sections, "settings_tax");
  const business = sectionData(sections, "business");
  const branch = sectionData(sections, "branch");
  const role = verifier.authorities.map((authority) => authority.role).find((value): value is TMembershipRole =>
    MEMBERSHIP_ROLES.includes(value as TMembershipRole),
  );
  const capabilities = Array.isArray(settings.capabilities)
    ? settings.capabilities.filter((value): value is string => typeof value === "string")
    : [];
  const text = (value: unknown): string => (typeof value === "string" ? value : "");
  return {
    profile: {
      id: verifier.user_id,
      name: verifier.name,
      email: null,
      phone: verifier.phone,
      status: "active",
      email_verified: false,
      two_factor_enabled: false,
      passkeys_count: 0,
      authorities: verifier.authorities,
      created_at: null,
    },
    membership: {
      id: identity.business_id,
      name: text(business.name) || identity.business_name,
      status: "active",
      business_code: null,
      category: null,
      capabilities,
      country_code: identity.country_code,
      currency: identity.currency,
      role: role ?? "cashier",
      branch_count: 1,
      branch_id: identity.branch_id,
      setup_complete: true,
      tax_pricing_mode: typeof settings.tax_pricing_mode === "string" ? settings.tax_pricing_mode : undefined,
      payment_collection_mode: settings.payment_collection_mode === "integrated" ? "integrated" : "manual_only",
    },
    branch: {
      address_line1: text(branch.address_line1),
      address_line2: text(branch.address_line2),
      business_id: identity.business_id,
      city: text(branch.city),
      code: text(branch.code),
      created_at: null,
      digital_address: text(branch.digital_address),
      email: text(branch.email),
      id: identity.branch_id,
      is_main: branch.is_main === true,
      name: text(branch.name) || identity.branch_name,
      phone: text(branch.phone),
      receipt_footer_text: text(branch.receipt_footer_text),
      receipt_header_text: text(branch.receipt_header_text),
      region: text(branch.region),
      whatsapp: text(branch.whatsapp),
    },
  };
}
