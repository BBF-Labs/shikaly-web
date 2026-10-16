import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pair a till",
  robots: { index: false, follow: false },
};

export default function DevicePairLayout({ children }: { children: React.ReactNode }) {
  return children;
}
