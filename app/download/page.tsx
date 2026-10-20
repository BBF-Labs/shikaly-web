import type { Metadata } from "next";

import { DownloadPageView } from "@/components/download/download-page-view";
import { fetchLatestDesktopRelease, type IDesktopRelease } from "@/lib";

export const metadata: Metadata = {
  title: "Download the desktop app",
  description:
    "Get Shikaly for Windows, macOS or Linux. Keep selling offline, print receipts to your printer and scan barcodes.",
  alternates: { canonical: "/download" },
};

export default async function DownloadPage() {
  // A failed lookup still shows the page; the buttons then open the releases list.
  const release: IDesktopRelease | null = await fetchLatestDesktopRelease().catch(() => null);
  return <DownloadPageView release={release} />;
}
