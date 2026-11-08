import type { Metadata } from "next";

import { ReleasesPageView } from "@/components/download/releases-page-view";
import { fetchDesktopReleases, type IDesktopRelease } from "@/lib";

export const metadata: Metadata = {
  title: "Desktop app releases",
  description: "Every version of the Shikaly desktop app, with what changed and the download for each computer.",
  alternates: { canonical: "/download/releases" },
};

export default async function ReleasesPage() {
  const releases: IDesktopRelease[] = await fetchDesktopReleases().catch(() => []);
  return <ReleasesPageView releases={releases} />;
}
