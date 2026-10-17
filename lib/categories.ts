export interface ICategorySuggestion {
  id?: string;
  name: string;
  slug?: string;
  isExisting?: boolean;
  isSuggested?: boolean;
}

const COMMON_ACRONYMS = new Set([
  "OTC",
  "HIV",
  "PPE",
  "IV",
  "GS1",
  "EAN",
  "SKU",
  "POS",
  "USB",
  "LED",
  "DVD",
  "GPS",
  "FMCG",
  "WHO",
  "FDA",
  "CBD",
  "IT",
  "PC",
  "TV",
]);

const LOWERCASE_WORDS = new Set([
  "a",
  "an",
  "and",
  "as",
  "at",
  "but",
  "by",
  "for",
  "in",
  "nor",
  "of",
  "on",
  "or",
  "so",
  "the",
  "to",
  "up",
  "with",
  "&",
]);

export const BUSINESS_TYPE_CATEGORIES: Record<string, string[]> = {
  pharmacy: [
    "Prescription Medicines",
    "Over-the-Counter (OTC)",
    "Pain Relief & Analgesics",
    "Antibiotics & Anti-Infectives",
    "Vitamins & Supplements",
    "First Aid & Wound Care",
    "Personal Care & Hygiene",
    "Maternal & Baby Care",
    "Medical Devices & Diagnostics",
    "Skin & Topical Care",
    "Cold, Cough & Flu",
    "Digestive Health",
    "Eye & Ear Care",
  ],
  chemist: [
    "Prescription Medicines",
    "Over-the-Counter (OTC)",
    "Pain Relief & Analgesics",
    "Antibiotics & Anti-Infectives",
    "Vitamins & Supplements",
    "First Aid & Wound Care",
    "Personal Care & Hygiene",
    "Maternal & Baby Care",
    "Medical Devices & Diagnostics",
    "Skin & Topical Care",
  ],
  healthcare: [
    "Prescription Medicines",
    "Over-the-Counter (OTC)",
    "First Aid & Wound Care",
    "Medical Devices & Diagnostics",
    "Vitamins & Supplements",
    "Personal Care & Hygiene",
  ],
  supermarket: [
    "Fresh Produce",
    "Dairy, Cheese & Eggs",
    "Beverages & Drinks",
    "Bakery & Bread",
    "Meat, Poultry & Seafood",
    "Pantry & Cooking Essentials",
    "Snacks & Confectionery",
    "Canned & Packaged Goods",
    "Frozen Foods",
    "Household & Cleaning",
    "Personal Care & Toiletries",
    "Baby Essentials",
  ],
  grocery: [
    "Fresh Produce",
    "Dairy, Cheese & Eggs",
    "Beverages & Drinks",
    "Bakery & Bread",
    "Pantry & Cooking Essentials",
    "Snacks & Confectionery",
    "Canned & Packaged Goods",
    "Household & Cleaning",
  ],
  retail: [
    "Apparel & Fashion",
    "Footwear & Shoes",
    "Home & Living",
    "Kitchenware & Dining",
    "Stationery & Office Supplies",
    "Beauty & Cosmetics",
    "Electronics & Accessories",
    "Toys, Games & Hobbies",
    "Gifts & Souvenirs",
    "Hardware & Tools",
    "Luggage & Travel Bags",
  ],
  restaurant: [
    "Starters & Appetizers",
    "Main Courses",
    "Side Dishes",
    "Desserts & Pastries",
    "Hot Beverages & Coffee",
    "Cold Drinks & Juices",
    "Alcoholic Beverages",
    "Combos & Daily Specials",
    "Snacks & Quick Bites",
  ],
  food: [
    "Starters & Appetizers",
    "Main Courses",
    "Side Dishes",
    "Desserts & Pastries",
    "Hot Beverages & Coffee",
    "Cold Drinks & Juices",
    "Alcoholic Beverages",
  ],
  electronics: [
    "Smartphones & Tablets",
    "Laptops & Computers",
    "Cables, Chargers & Adapters",
    "Audio, Headphones & Speakers",
    "Storage, Flash Drives & Hard Drives",
    "Power Banks & Batteries",
    "Wearables & Smartwatches",
    "Gaming & Accessories",
    "Device Parts & Components",
  ],
  wholesale: [
    "Bulk Packaged Goods",
    "FMCG Cartons & Cases",
    "Raw Materials",
    "Packaging & Disposables",
    "Commercial Cleaning & Supplies",
    "Beverage Crates",
  ],
  fashion: [
    "Men's Clothing",
    "Women's Clothing",
    "Children & Infants",
    "Shoes & Footwear",
    "Bags, Purses & Wallets",
    "Jewelry & Watches",
    "Accessories & Belts",
  ],
  beauty: [
    "Skincare",
    "Haircare & Treatments",
    "Makeup & Cosmetics",
    "Fragrances & Perfumes",
    "Nail Care & Polishes",
    "Body & Bath",
    "Tools & Accessories",
  ],
  general: [
    "General Merchandise",
    "Fast Moving Goods",
    "Specialty Items",
    "Accessories",
    "Consumables",
    "Services & Labor",
  ],
  other: [
    "General Merchandise",
    "Fast Moving Goods",
    "Specialty Items",
    "Accessories",
    "Consumables",
    "Services & Labor",
  ],
};

function capitalizeWord(word: string, isFirstOrLast: boolean): string {
  const cleanWord = word.trim();
  if (!cleanWord) return "";

  const upperCandidate = cleanWord.toUpperCase();
  if (COMMON_ACRONYMS.has(upperCandidate)) {
    return upperCandidate;
  }

  const parenthesizedMatch = cleanWord.match(/^\(([a-zA-Z0-9]+)\)$/);
  if (parenthesizedMatch && parenthesizedMatch[1]) {
    const inner = parenthesizedMatch[1].toUpperCase();
    if (COMMON_ACRONYMS.has(inner)) {
      return `(${inner})`;
    }
  }

  const lowerWord = cleanWord.toLowerCase();
  if (!isFirstOrLast && LOWERCASE_WORDS.has(lowerWord)) {
    return lowerWord;
  }

  if (cleanWord.includes("-")) {
    const parts = cleanWord.split("-");
    return parts
      .map((part, index) => {
        const isLowerParticle = index > 0 && index < parts.length - 1 && LOWERCASE_WORDS.has(part.toLowerCase());
        if (isLowerParticle) {
          return part.toLowerCase();
        }
        return capitalizeWord(part, index === 0);
      })
      .join("-");
  }

  if (cleanWord.includes("/")) {
    return cleanWord
      .split("/")
      .map((part) => capitalizeWord(part, true))
      .join(" / ");
  }

  return cleanWord.charAt(0).toUpperCase() + cleanWord.slice(1).toLowerCase();
}

export function normalizeCategoryName(raw: string): string {
  if (!raw) return "";

  const collapsed = raw.trim().replace(/\s+/g, " ");
  if (!collapsed) return "";

  const words = collapsed.split(" ");
  const normalizedWords = words.map((word, idx) => {
    const isFirstOrLast = idx === 0 || idx === words.length - 1;
    return capitalizeWord(word, isFirstOrLast);
  });

  return normalizedWords.join(" ");
}

export function getCategoryKey(name: string): string {
  if (!name) return "";
  return name.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function getSuggestedCategories(businessType?: string | null): string[] {
  if (!businessType) {
    return BUSINESS_TYPE_CATEGORIES.general ?? [];
  }

  const normalizedType = businessType.toLowerCase().trim();

  for (const [key, list] of Object.entries(BUSINESS_TYPE_CATEGORIES)) {
    if (normalizedType.includes(key) || key.includes(normalizedType)) {
      return list;
    }
  }

  return BUSINESS_TYPE_CATEGORIES.general ?? [];
}

export interface MergeCategoriesParams {
  businessType?: string | null;
  existingCategories?: (string | { id?: string; name: string; slug?: string })[];
  query?: string;
}

export interface MergedCategoriesResult {
  all: ICategorySuggestion[];
  filtered: ICategorySuggestion[];
  exactMatch: ICategorySuggestion | null;
  normalizedCustom: string | null;
}

export function mergeAndDeduplicateCategories(params: MergeCategoriesParams): MergedCategoriesResult {
  const { businessType, existingCategories = [], query = "" } = params;

  const seenKeys = new Map<string, ICategorySuggestion>();

  for (const item of existingCategories) {
    const rawName = typeof item === "string" ? item : item.name;
    const normalized = normalizeCategoryName(rawName);
    if (!normalized) continue;
    const key = getCategoryKey(normalized);
    if (!key) continue;

    if (!seenKeys.has(key)) {
      seenKeys.set(key, {
        id: typeof item === "string" ? undefined : item.id,
        name: normalized,
        slug: typeof item === "string" ? undefined : item.slug,
        isExisting: true,
        isSuggested: false,
      });
    }
  }

  const suggestions = getSuggestedCategories(businessType);
  for (const suggestedName of suggestions) {
    const normalized = normalizeCategoryName(suggestedName);
    if (!normalized) continue;
    const key = getCategoryKey(normalized);
    if (!key) continue;

    if (!seenKeys.has(key)) {
      seenKeys.set(key, {
        name: normalized,
        isExisting: false,
        isSuggested: true,
      });
    }
  }

  const all = Array.from(seenKeys.values());

  const trimmedQuery = query.trim();
  const normalizedQuery = normalizeCategoryName(trimmedQuery);
  const queryKey = getCategoryKey(trimmedQuery);

  let exactMatch: ICategorySuggestion | null = null;
  if (queryKey) {
    exactMatch = seenKeys.get(queryKey) ?? null;
  }

  const filtered = trimmedQuery
    ? all.filter((item) => {
        const itemKey = getCategoryKey(item.name);
        return itemKey.includes(queryKey) || item.name.toLowerCase().includes(trimmedQuery.toLowerCase());
      })
    : all;

  const normalizedCustom = trimmedQuery && !exactMatch ? normalizedQuery : null;

  return {
    all,
    filtered,
    exactMatch,
    normalizedCustom,
  };
}
