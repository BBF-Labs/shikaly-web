import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Roles",
  robots: { index: false, follow: false },
};

export default function RolesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
