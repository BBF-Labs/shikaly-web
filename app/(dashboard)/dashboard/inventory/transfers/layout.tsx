import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Stock Transfers",
  robots: { index: false, follow: false },
};

export default function StockTransfersLayout({ children }: { children: React.ReactNode }) {
  return children;
}
