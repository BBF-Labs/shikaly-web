import { Faq, type FaqItem } from "@/components/landing/home/faq";

const FAQS: FaqItem[] = [
  {
    question: "Is there a fee to start?",
    answer:
      "No. You can start on the free plan and move up when your shop needs more branches, till terminals or staff. Nothing is charged until you choose a paid plan.",
  },
  {
    question: "What do mobile money and card payments cost?",
    answer:
      "Payments are processed through Paystack. The fee for each payment is shown before you take it and again on the receipt, so the amount in your records matches what lands in your account.",
  },
  {
    question: "Can I change or cancel my plan?",
    answer:
      "Yes. Upgrades take effect straight away. Downgrades and cancellations take effect at the end of the period you have paid for, and you keep your data either way.",
  },
  {
    question: "What happens if I go over a limit?",
    answer:
      "Shikaly tells you before you reach a branch, device or text message limit and shows what upgrading adds. Nothing is deleted if you decide to stay where you are.",
  },
  {
    question: "Do you charge for text messages?",
    answer:
      "Each plan includes a monthly allowance of receipt and alert texts. You can see your usage in the dashboard, and sending stops at the limit instead of charging you extra.",
  },
];

export function PricingFaq() {
  return <Faq title="Pricing questions" items={FAQS} />;
}
