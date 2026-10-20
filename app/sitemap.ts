import type { MetadataRoute } from "next";

import { CONFIG } from "@/utils/config";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    {
      url: CONFIG.SITE_URL,
      lastModified: now,
    },
    { url: `${CONFIG.SITE_URL}/terms`, lastModified: now },
    { url: `${CONFIG.SITE_URL}/privacy`, lastModified: now },
    { url: `${CONFIG.SITE_URL}/legal`, lastModified: now },
  ];
}
