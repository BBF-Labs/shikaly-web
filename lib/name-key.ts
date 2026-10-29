// Mirrors the backend NameNormalizer::key(): NFKC, lowercase, apostrophes dropped, other
// punctuation and symbols as spaces, whitespace collapsed. "Coca-Cola " and "coca cola" share a key.
export function nameKey(raw: string): string {
  return raw
    .normalize("NFKC")
    .toLowerCase()
    .replace(/['‘’ʼ]/g, "")
    .replace(/[\p{P}\p{S}]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Trims and collapses inner whitespace, keeping the person's own spelling for display.
export function displayName(raw: string): string {
  return raw.trim().replace(/\s+/g, " ");
}
