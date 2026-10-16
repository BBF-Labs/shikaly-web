import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sell",
  robots: { index: false, follow: false },
};

/** The till: full-screen, no dashboard chrome, never indexed. */
export default function PosSellLayout({ children }: { children: React.ReactNode }) {
  return children;
}
