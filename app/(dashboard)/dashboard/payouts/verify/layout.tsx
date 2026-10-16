import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Verify your business",
  robots: { index: false, follow: false },
};

export default function PayoutsVerifyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
