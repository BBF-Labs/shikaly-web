"use client";

import { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const FAQS = [
  {
    question:
      "Does Shikaly genuinely work when the internet is completely down?",
    answer:
      "Yes. The point of sale engine runs locally inside your terminal using an embedded offline cache and IndexedDB storage. Cashiers can scan barcodes, calculate change, apply discounts, and print physical thermal receipts with zero internet or during power cuts. Once your internet or Wi-Fi reconnects, all pending transactions sync automatically with your cloud dashboard in the background.",
  },
  {
    question:
      "How do Mobile Money and card payments get paid into my business account?",
    answer:
      "Every cedi collected through MTN MoMo, Telecel Cash, AT Money, and GH-Link/Visa/Mastercard is processed through our Paystack-powered gateway. Every morning, settled funds are automatically swept directly into your verified Ghanaian bank account (Stanbic, Ecobank, GCB, CalBank, Zenith, etc.) or merchant MoMo SIM, complete with automated transaction fee deductions and reconciliation summaries.",
  },
  {
    question:
      "What hardware does Shikaly support? Do I need to buy expensive equipment?",
    answer:
      "Shikaly runs on any standard Windows PC, Mac, Android tablet, or iPad. It integrates seamlessly with standard plug-and-play USB, Bluetooth, and Ethernet ESC/POS thermal printers (58mm & 80mm), 1D/2D laser barcode scanners, and RJ11 automated cash drawers. You can use your existing hardware or opt for our pre-configured Shikaly All-in-One hardware kits.",
  },
  {
    question:
      "How does multi-branch inventory and inter-branch transfers work?",
    answer:
      "You have a unified view of all branches (e.g., Accra Central, Spintex, Kumasi Adum). You can assign individual branch price overrides while keeping your product catalog centralized. When rebalancing stock, inter-branch transfer orders require a maker-checker confirmation (dispatched from Branch A, scanned and accepted at Branch B) to eliminate inventory leakage.",
  },
  {
    question:
      "Are receipts compliant with the Ghana Revenue Authority (GRA) E-VAT?",
    answer:
      "Yes. Shikaly automatically calculates 15% VAT, 2.5% NHIL, and 2.5% GETFund based on official basis-point tax schedules. It generates compliant fiscal signatures and verification QR codes printed directly on customer receipts, keeping your business fully audit-ready without manual bookkeeping.",
  },
  {
    question: "When will waitlist members receive access to the platform?",
    answer:
      "We are currently rolling out with our initial pilot merchant cohort across Greater Accra and Kumasi. Waitlist applicants will receive invitations in weekly tranches beginning in Q1. Early-access members receive priority onboarding, 3 months of zero software fees, and hands-on installation support from our engineering team.",
  },
];

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="py-20 relative">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <Badge
            variant="outline"
            className="mb-4 border-white/20 bg-white/[0.04] text-white px-3 py-1 text-xs"
          >
            <HelpCircle className="h-3.5 w-3.5 mr-1.5 text-emerald-400" />
            Frequently Asked Questions
          </Badge>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
            Everything you need to know.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-muted-foreground leading-relaxed">
            Have questions about offline compatibility, hardware, or payments?
            Here are the facts.
          </p>
        </div>

        <div className="space-y-4">
          {FAQS.map((faq, i) => {
            const isOpen = openIndex === i;
            return (
              <div
                key={i}
                className="overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.03] to-black/30 backdrop-blur-xl transition-all"
              >
                <button
                  type="button"
                  onClick={() => toggle(i)}
                  className="flex w-full items-center justify-between p-6 text-left transition-colors hover:bg-white/[0.02]"
                >
                  <span className="text-base sm:text-lg font-semibold text-white">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-300",
                      isOpen && "rotate-180 text-emerald-400",
                    )}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-6 pt-2 text-sm sm:text-base text-muted-foreground leading-relaxed border-t border-white/[0.05]">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
