import type { Metadata } from "next";

import { TeamPageView } from "@/components/team/team-page-view";

export const metadata: Metadata = {
  title: "Team",
  description: "The small team in Accra that builds Shikaly.",
  alternates: { canonical: "/team" },
};

export default function TeamPage() {
  return <TeamPageView />;
}
