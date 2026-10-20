import type { MetadataRoute } from "next";

import { CONFIG } from "@/utils/config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/pay/"],
    },
    sitemap: `${CONFIG.SITE_URL}/sitemap.xml`,
  };
}
