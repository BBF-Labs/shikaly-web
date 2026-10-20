/**
 * Shikaly Asset Catalog
 * Centralized parallel exports for all brand, image, and graphic assets.
 *
 * Usage examples:
 *   import { IMAGES, LOGOS, ASSETS } from "@/lib/assets";
 *   <img src={IMAGES.LOGO} alt="Shikaly" />
 *   <img src={IMAGES.PAYMENTS.MTN_MOMO} alt="MTN MoMo" />
 */

export const LOGOS = {
  /** Primary landscape vector wordmark */
  PRIMARY: "/assets/logo/shikaly-landscape.svg",
  LANDSCAPE: "/assets/logo/shikaly-landscape.svg",
  PORTRAIT: "/assets/logo/shikaly-portrait.svg",
  COWRIE: "/assets/logo/shikaly-cowrie.svg",
  COWRIE_WHITE: "/assets/logo/shikaly-cowrie-white.svg",
  ICON: "/assets/logo/shikaly-app-icon-large.svg",
  PNG: {
    LANDSCAPE: "/assets/logo/shikaly-landscape.png",
    PORTRAIT: "/assets/logo/shikaly-portrait.png",
    ICON: "/assets/logo/shikaly-icon.png",
  },
} as const;

export const PAYMENT_METHODS = {
  MTN_MOMO: "/assets/payment-methods/mtn.svg",
  TELECEL_CASH: "/assets/payment-methods/telecel.svg",
  AIRTELTIGO_MONEY: "/assets/payment-methods/at.svg",
  VISA: "/assets/payment-methods/visa.svg",
  MASTERCARD: "/assets/payment-methods/mastercard.svg",
} as const;

export const HERO_GRAPHICS = {
  RETAIL_AUTH_HERO: "/retail_auth_hero.png",
  MODERN_POS: "/Modern POS Retail Checkout Mockup.png",
  MODERN_RETAIL_DASHBOARD:
    "/Modern Retail Dashboard with Confident Entrepreneur.png",
  RITEMART_DASHBOARD: "/RiteMart Smart Inventory Dashboard.png",
  LOGIN_HERO: "/login_hero.jpg",
} as const;

export const LIFESTYLE_IMAGES = {
  PHARMACY_COUNTER: "/images/pharmacy-counter.jpg",
  STUDENT_SELLER: "/images/student-seller.jpg",
  BOUTIQUE_RETAIL: "/images/boutique-retail.jpg",
  SUPERMARKET_COUNTER: "/images/supermarket-counter.jpg",
  CTA_BANNER: "/images/heroic-cta-banner.jpg",
} as const;

export const IMAGES = {
  LOGO: LOGOS.PRIMARY,
  LOGO_ICON: LOGOS.ICON,
  LOGO_PORTRAIT: LOGOS.PORTRAIT,
  AUTH_HERO: HERO_GRAPHICS.RETAIL_AUTH_HERO,
  RETAIL_AUTH_HERO: HERO_GRAPHICS.RETAIL_AUTH_HERO,
  POS_HERO: HERO_GRAPHICS.MODERN_POS,
  DASHBOARD_HERO: HERO_GRAPHICS.MODERN_RETAIL_DASHBOARD,
  RITEMART_HERO: HERO_GRAPHICS.RITEMART_DASHBOARD,
  PAYMENTS: PAYMENT_METHODS,
  PHARMACY_COUNTER: LIFESTYLE_IMAGES.PHARMACY_COUNTER,
  STUDENT_SELLER: LIFESTYLE_IMAGES.STUDENT_SELLER,
  BOUTIQUE_RETAIL: LIFESTYLE_IMAGES.BOUTIQUE_RETAIL,
  SUPERMARKET_COUNTER: LIFESTYLE_IMAGES.SUPERMARKET_COUNTER,
  CTA_BANNER: LIFESTYLE_IMAGES.CTA_BANNER,
} as const;

export const ASSETS = {
  IMAGES,
  LOGOS,
  PAYMENT_METHODS,
  HERO_GRAPHICS,
  LIFESTYLE_IMAGES,
} as const;

/**
 * Generates a deterministic, colorful Dicebear avatar URL for a given user seed/name.
 */
export function getDicebearAvatar(seed: string): string {
  const safeSeed = encodeURIComponent(seed.trim().toLowerCase() || "user");
  return `https://api.dicebear.com/9.x/lorelei/svg?seed=${safeSeed}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`;
}

export default ASSETS;
