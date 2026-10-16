import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Permissions Matrix",
  robots: { index: false, follow: false },
};

export default function PermissionsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
