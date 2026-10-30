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

// Mirrors the backend NameNormalizer::display(): trims and collapses whitespace. Mixed case is the
// person's own choice and stays; all lower or all upper case gets a capital per word ("coca-cola" -> "Coca-Cola").
export function displayName(raw: string): string {
  const value = raw.trim().replace(/\s+/g, " ");
  if (value !== value.toLowerCase() && value !== value.toUpperCase()) return value;
  return value.toLowerCase().replace(/(?<![\p{L}\p{N}'‘’ʼ])\p{L}/gu, (letter) => letter.toUpperCase());
}
