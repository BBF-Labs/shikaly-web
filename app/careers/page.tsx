import type { Metadata } from "next";

import { CareersPageView } from "@/components/careers/careers-page-view";

export const metadata: Metadata = {
  title: "Careers",
  description: "Build the till Ghanaian shops rely on. See open roles at Shikaly or tell us about yourself.",
  alternates: { canonical: "/careers" },
};

export default function CareersPage() {
  return <CareersPageView />;
}
