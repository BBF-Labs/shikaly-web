import type { Metadata } from "next";

import { StatusView } from "@/components/status/status-view";

export const metadata: Metadata = {
  title: "Status",
  description: "How Shikaly's services are running right now.",
  alternates: { canonical: "/status" },
};

export default function StatusPage() {
  return <StatusView />;
}
