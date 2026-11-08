import type { Metadata } from "next";

import { LegalPage, type LegalSection } from "@/components/legal";

export const metadata: Metadata = {
  title: "Legal",
  description:
    "Shikaly's terms, privacy policy and how to reach us about legal matters.",
  alternates: { canonical: "/legal" },
};

const SECTIONS: LegalSection[] = [
  {
    title: "Terms of Service",
    paragraphs: [
      "The rules for using Shikaly: your account, plans and billing, customer payments, your data and when an account can be suspended.",
    ],
    link: { href: "/terms", label: "Read the Terms of Service" },
  },
  {
    title: "Privacy Policy",
    paragraphs: [
      "What personal data we collect, how we use it, who we share it with, how long we keep it and how to ask us to delete it. It also explains how Sign in with Google works.",
    ],
    link: { href: "/privacy", label: "Read the Privacy Policy" },
  },
  {
    title: "Who to contact",
    bullets: [
      "Legal, privacy and data requests: compliance@shikaly.app",
      "Security concerns and vulnerability reports: security@shikaly.app",
      "General help: support@shikaly.app",
    ],
  },
];

export default function LegalIndexPage() {
  return (
    <LegalPage
      title="Legal"
      updated="20 October 2026"
      intro="Everything about how Shikaly handles your business and your data, in one place."
      sections={SECTIONS}
    />
  );
}
