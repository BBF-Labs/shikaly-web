import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Customer feedback",
  robots: { index: false, follow: false },
};

export default function FeedbackLayout({ children }: { children: React.ReactNode }) {
  return children;
}
