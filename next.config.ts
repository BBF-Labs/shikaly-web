import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Serve built assets from a CDN when one is set; change the CDN by changing this value.
  assetPrefix: process.env.NEXT_PUBLIC_CDN_URL || undefined,
  // Dev HMR is host-checked; browsing via 127.0.0.1 while the app is
  // served as localhost breaks WebSockets and can leave client clicks dead.
  allowedDevOrigins: ["127.0.0.1"],
  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "date-fns",
      "recharts",
      "@tanstack/react-table",
      "@tanstack/react-query",
    ],
  },
};

export default nextConfig;
