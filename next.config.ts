import { withSerwist } from "@serwist/turbopack";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Dev HMR is host-checked; browsing via 127.0.0.1 while the app is
  // served as localhost breaks WebSockets and can leave client clicks dead.
  allowedDevOrigins: ["127.0.0.1"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "cdn.shikaly.app" },
      { protocol: "https", hostname: "**.shikaly.app" },
      { protocol: "http", hostname: "localhost" },
    ],
  },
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

export default withSerwist(nextConfig);
