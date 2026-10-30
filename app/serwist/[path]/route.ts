import { createSerwistRoute } from "@serwist/turbopack";
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";

const gitRevision = spawnSync("git", ["rev-parse", "HEAD"], { encoding: "utf-8" }).stdout?.trim();
const revision = gitRevision || randomUUID();

// The till's shells are precached so a reload with no network still opens them.
const SHELL_ROUTES = ["/till", "/pos", "/pos/sync", "/pos/shift/open", "/pos/shift/close"];

export const { dynamic, dynamicParams, revalidate, generateStaticParams, GET } = createSerwistRoute({
  swSrc: "service-worker/sw.ts",
  useNativeEsbuild: true,
  additionalPrecacheEntries: SHELL_ROUTES.map((url) => ({ url, revision })),
  globPatterns: [
    ".next/static/**/*.{js,css,woff,woff2,png,svg,ico,webp}",
    "public/fonts/**/*",
    "public/sounds/**/*",
    "public/assets/logo/**/*",
    "public/assets/payment-methods/**/*",
    "public/icon.png",
    "public/apple-icon.png",
    "public/favicon.ico",
  ],
  maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
});
