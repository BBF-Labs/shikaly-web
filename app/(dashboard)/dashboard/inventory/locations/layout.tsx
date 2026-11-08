import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Stock Locations",
  robots: { index: false, follow: false },
};

export default function StockLocationsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
