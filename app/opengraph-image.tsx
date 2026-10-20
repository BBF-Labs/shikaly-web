import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from "@/lib/og";

export const runtime = "nodejs";

export const alt = "Shikaly | Built for how Ghana sells";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function OpenGraphImage() {
  return renderOgImage({
    variant: "home",
    headline: "Built for how Ghana sells.",
    subline: "Point of sale, stock and mobile money for Ghanaian businesses.",
    image: "images/pharmacy-counter.jpg",
  });
}
