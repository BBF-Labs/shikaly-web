import localFont from "next/font/local";
import { cn } from "@/lib/utils";

/** Base UI & body copy: DM Sans (reference UI standard, self-hosted) */
export const dmSans = localFont({
  src: [
    {
      path: "../public/fonts/dmsans-regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/dmsans-medium.ttf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../public/fonts/dmsans-semibold.ttf",
      weight: "600",
      style: "normal",
    },
    { path: "../public/fonts/dmsans-bold.ttf", weight: "700", style: "normal" },
    {
      path: "../public/fonts/dmsans-extrabold.ttf",
      weight: "800",
      style: "normal",
    },
  ],
  variable: "--font-dm-sans",
  display: "swap",
});

/** Headings, KPI values, and logo mark: Bricolage Grotesque (self-hosted) */
export const bricolageGrotesque = localFont({
  src: [
    {
      path: "../public/fonts/bricolagegrotesque-opsz-wdth-wght--regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/bricolagegrotesque-opsz-wdth-wght--medium.ttf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../public/fonts/bricolagegrotesque-opsz-wdth-wght--semibold.ttf",
      weight: "600",
      style: "normal",
    },
    {
      path: "../public/fonts/bricolagegrotesque-opsz-wdth-wght--bold.ttf",
      weight: "700",
      style: "normal",
    },
    {
      path: "../public/fonts/bricolagegrotesque-opsz-wdth-wght--extrabold.ttf",
      weight: "800",
      style: "normal",
    },
  ],
  variable: "--font-bricolage",
  display: "swap",
});

/** The logo wordmark and social share images: Space Grotesk (self-hosted), per the brand sheet */
export const spaceGrotesk = localFont({
  src: [
    {
      path: "../public/fonts/spacegrotesk.ttf",
      weight: "300 700",
      style: "normal",
    },
  ],
  variable: "--font-space-grotesk",
  display: "swap",
});

/** Monospace: Geist Mono (self-hosted) */
export const geistMono = localFont({
  src: [
    {
      path: "../public/fonts/geistmono-wght--regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/geistmono-wght--bold.ttf",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-geist-mono",
  display: "swap",
});

export const fontVariables = cn(
  dmSans.variable,
  bricolageGrotesque.variable,
  spaceGrotesk.variable,
  geistMono.variable,
);
