import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from "@/lib/og";

export const runtime = "nodejs";

export const alt = "About Shikaly";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function AboutOpenGraphImage() {
  return renderOgImage({
    variant: "industry",
    eyebrow: "About us",
    headline: "Made for the shops that keep Ghana running.",
    image: "images/boutique-retail.jpg",
  });
}
