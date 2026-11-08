import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shift",
  robots: { index: false, follow: false },
};

export default function ShiftLayout({ children }: { children: React.ReactNode }) {
  return children;
}
