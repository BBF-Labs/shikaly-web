import type { Metadata } from "next";

import { ContactPageView } from "@/components/contact/contact-page-view";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Chat with the Shikaly team in Accra, or write to the right inbox for help, sales, billing and security.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return <ContactPageView />;
}
