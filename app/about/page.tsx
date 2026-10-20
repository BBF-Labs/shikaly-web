import type { Metadata } from "next";

import { AboutPageView } from "@/components/about/about-page-view";

export const metadata: Metadata = {
  title: "About us",
  description:
    "Shikaly is point of sale, stock and mobile money for Ghanaian businesses, built by BetaForge Labs.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return <AboutPageView />;
}
