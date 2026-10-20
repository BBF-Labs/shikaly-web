import { Toaster } from "@/components/ui/sonner";
import { SIDEBAR_PREFERENCE_SCRIPT } from "@/lib";
import { fontVariables } from "@/lib/fonts";
import { cn } from "@/lib/utils";
import { OfflineSyncProvider } from "@/providers/offline-sync-provider";
import { RealtimeProvider } from "@/providers/realtime-provider";
import { QueryProvider } from "@/providers/query-provider";
import { ThemeProvider } from "@/providers/theme-provider";
import { CONFIG } from "@/utils/config";
import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAF7F2" },
    { media: "(prefers-color-scheme: dark)", color: "#082A1A" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
};

export const metadata: Metadata = {
  metadataBase: new URL(CONFIG.SITE_URL || "http://localhost:3000"),
  title: {
    default: "Shikaly | Modular Business Suite for Ghanaian Retail & SMEs",
    template: "%s | Shikaly",
  },
  description:
    "Sell, track stock, manage staff, and get paid. Shikaly brings offline-capable point of sale, multi-branch inventory, staff management, and Paystack payments to Ghanaian businesses.",
  keywords: [
    "Shikaly",
    "Ghana POS",
    "Point of Sale Ghana",
    "Retail Business Suite",
    "Inventory Management Ghana",
    "Paystack MoMo POS",
    "BetaForge Labs",
    "Offline POS",
  ],
  authors: [{ name: "BetaForge Labs", url: "https://shikaly.app" }],
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [
      { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
  },
  manifest: "/manifest.webmanifest",
  openGraph: {
    title: "Shikaly | Modular Business Suite for Ghanaian Retail & SMEs",
    description:
      "Sell, track stock, manage staff, and get paid. Offline-capable point of sale, multi-branch inventory, staff roles, and Paystack payments.",
    url: CONFIG.SITE_URL,
    siteName: "Shikaly",
    locale: "en_GH",
    type: "website",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Shikaly | Modular Business Suite for Ghanaian Retail & SMEs",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Shikaly | Modular Business Suite for Ghanaian Retail & SMEs",
    description:
      "Sell, track stock, manage staff, and get paid. Offline-capable point of sale, multi-branch inventory, and Paystack payments.",
    site: "@shikalyapp",
    creator: "@shikalyapp",
    images: ["/twitter-image"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("h-full", "antialiased", "font-sans", "overflow-x-clip", fontVariables)}
    >
      <head>
        <script
          id="sidebar-preference"
          dangerouslySetInnerHTML={{ __html: SIDEBAR_PREFERENCE_SCRIPT }}
        />
      </head>
      <body className="min-h-screen flex flex-col w-full max-w-full overflow-x-clip antialiased bg-[#FAF7F2] text-[#191A19] selection:bg-[#EA580C]/20 selection:text-[#EA580C]">
        <Script src="https://js.paystack.co/v1/inline.js" strategy="lazyOnload" />
        <NuqsAdapter>
          <ThemeProvider
            attribute="class"
            defaultTheme="light"
            enableSystem
            disableTransitionOnChange
          >
            <QueryProvider>
              <RealtimeProvider>
                <OfflineSyncProvider>{children}</OfflineSyncProvider>
              </RealtimeProvider>
            </QueryProvider>
            <Toaster
              position="top-right"
              richColors
              closeButton
              duration={5000}
            />
          </ThemeProvider>
        </NuqsAdapter>
      </body>
    </html>
  );
}
