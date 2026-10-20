import type { Metadata } from "next";

import { PayShell } from "@/components/pay";

export const metadata: Metadata = {
  title: "Pay",
  referrer: "no-referrer",
  robots: { index: false, follow: false },
};

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return <PayShell>{children}</PayShell>;
}
