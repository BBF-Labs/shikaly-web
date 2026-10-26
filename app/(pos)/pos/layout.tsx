import type { Metadata } from "next";

import { AuthShell } from "@/components/auth/auth-shell";

export const metadata: Metadata = {
  title: "Sell",
  robots: { index: false, follow: false },
};

/** The till: full-screen, no dashboard chrome, never indexed. */
export default function PosSellLayout({ children }: { children: React.ReactNode }) {
  return <AuthShell variant="app">{children}</AuthShell>;
}
