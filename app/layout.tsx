import { Toaster } from "@/components/ui/sonner";
import { SIDEBAR_PREFERENCE_SCRIPT } from "@/lib";
import { fontVariables } from "@/lib/fonts";
import { cn } from "@/lib/utils";
import { QueryProvider } from "@/providers/query-provider";
import { ThemeProvider } from "@/providers/theme-provider";
import type { Metadata, Viewport } from "next";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: "#FAF7F2",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: {
    default: "Shikaly — We Launch Soon | The Operating System for Ghanaian Commerce",
    template: "%s · Shikaly",
  },
  description:
    "Shikaly brings lightning-fast offline POS, multi-branch inventory, instant Paystack & MoMo checkout, and GRA E-VAT compliant receipts to growing businesses across Ghana.",
  keywords: [
    "Shikaly",
    "Ghana POS",
    "Point of Sale Ghana",
    "Inventory Management Ghana",
    "Paystack MoMo POS",
    "BetaForge Labs",
    "GRA E-VAT receipt software",
  ],
  authors: [{ name: "BetaForge Labs", url: "https://shikaly.com" }],
  openGraph: {
    title: "Shikaly — We Launch Soon | The Operating System for Ghanaian Commerce",
    description:
      "Lightning-fast offline POS, multi-branch inventory, and Paystack & MoMo checkout built for Ghanaian businesses.",
    url: "https://shikaly.com",
    siteName: "Shikaly",
    locale: "en_GH",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Shikaly — We Launch Soon",
    description:
      "Lightning-fast offline POS, multi-branch inventory, and Paystack & MoMo checkout for Ghanaian businesses.",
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
      className={cn("h-full", "antialiased", "font-sans", fontVariables)}
    >
      <head>
        <script
          id="sidebar-preference"
          dangerouslySetInnerHTML={{ __html: SIDEBAR_PREFERENCE_SCRIPT }}
        />
      </head>
      <body className="min-h-screen flex flex-col overflow-x-hidden antialiased bg-[#FAF7F2] text-[#191A19] selection:bg-[#EA580C]/20 selection:text-[#EA580C]">
        <NuqsAdapter>
          <ThemeProvider
            attribute="class"
            defaultTheme="light"
            forcedTheme="light"
            enableSystem={false}
          >
            <QueryProvider>{children}</QueryProvider>
            <Toaster
              position="top-center"
              richColors
              closeButton
              duration={6000}
            />
          </ThemeProvider>
        </NuqsAdapter>
      </body>
    </html>
  );
}
