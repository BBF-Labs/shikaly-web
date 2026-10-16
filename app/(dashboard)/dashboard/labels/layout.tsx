import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Barcode labels",
  robots: { index: false, follow: false },
};

export default function LabelsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
