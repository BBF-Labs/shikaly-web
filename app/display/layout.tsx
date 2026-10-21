import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Customer screen",
  referrer: "no-referrer",
  robots: { index: false, follow: false },
};

export default function DisplayLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-[#FAF7F2] font-body text-foreground dark:bg-background">{children}</div>;
}
