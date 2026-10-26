import type { MetadataRoute } from "next";

import { BLOG_POSTS } from "@/lib/blog";
import { CONFIG } from "@/utils/config";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    {
      url: CONFIG.SITE_URL,
      lastModified: now,
    },
    { url: `${CONFIG.SITE_URL}/pricing`, lastModified: now },
    { url: `${CONFIG.SITE_URL}/about`, lastModified: now },
    { url: `${CONFIG.SITE_URL}/contact`, lastModified: now },
    { url: `${CONFIG.SITE_URL}/team`, lastModified: now },
    { url: `${CONFIG.SITE_URL}/careers`, lastModified: now },
    { url: `${CONFIG.SITE_URL}/careers/marketing`, lastModified: now },
    { url: `${CONFIG.SITE_URL}/careers/hr`, lastModified: now },
    { url: `${CONFIG.SITE_URL}/careers/influencers`, lastModified: now },
    { url: `${CONFIG.SITE_URL}/cookies`, lastModified: now },
    { url: `${CONFIG.SITE_URL}/status`, lastModified: now },
    { url: `${CONFIG.SITE_URL}/download`, lastModified: now },
    { url: `${CONFIG.SITE_URL}/download/releases`, lastModified: now },
    { url: `${CONFIG.SITE_URL}/terms`, lastModified: now },
    { url: `${CONFIG.SITE_URL}/privacy`, lastModified: now },
    { url: `${CONFIG.SITE_URL}/legal`, lastModified: now },
    { url: `${CONFIG.SITE_URL}/blog`, lastModified: now },
    ...BLOG_POSTS.map((post) => ({
      url: `${CONFIG.SITE_URL}/blog/${post.slug}`,
      lastModified: new Date(post.publishedAt),
    })),
  ];
}
