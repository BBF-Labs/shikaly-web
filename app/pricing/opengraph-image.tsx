import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from "@/lib/og";

export const runtime = "nodejs";

export const alt = "Shikaly pricing";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function PricingOpenGraphImage() {
  return renderOgImage({
    variant: "feature",
    eyebrow: "Pricing",
    headline: "Simple plans for every shop.",
    subline: "Start free. See every fee before you pay it.",
    image: "Modern POS Retail Checkout Mockup.png",
  });
}
