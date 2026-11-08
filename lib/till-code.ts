import { ROUTES } from "./constants";

export const PAIRING_CODE_LENGTH = 8;

export const PAIRING_CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

const NOT_IN_ALPHABET = new RegExp(`[^${PAIRING_CODE_ALPHABET}]`, "g");

export function normalizePairingCode(input: string): string {
  return input.toUpperCase().replace(NOT_IN_ALPHABET, "").slice(0, PAIRING_CODE_LENGTH);
}

export function isCompletePairingCode(input: string): boolean {
  return normalizePairingCode(input).length === PAIRING_CODE_LENGTH;
}

export function formatPairingCode(input: string): string {
  const code = normalizePairingCode(input);
  return code.length > 4 ? `${code.slice(0, 4)}-${code.slice(4)}` : code;
}

export function pairingCodeGroups(input: string): [string, string] {
  const code = normalizePairingCode(input);
  return [code.slice(0, 4), code.slice(4)];
}

export function tillClaimUrl(origin: string, code: string): string {
  return `${origin.replace(/\/$/, "")}${ROUTES.TILL}?code=${encodeURIComponent(normalizePairingCode(code))}`;
}
