const FAQS = [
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

/** The questions people ask before choosing a plan, as cards that open and close. */
export function PricingFaq() {
  return (
    <section
      aria-labelledby="pricing-faq-title"
      className="bg-[#FAF7F2] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-4xl px-6 lg:px-12">
        <h2
          id="pricing-faq-title"
          className="text-3xl font-extrabold tracking-tight text-[#141514] sm:text-4xl"
        >
          Pricing questions
        </h2>
        <div className="mt-8 flex flex-col gap-3">
          {FAQS.map((faq) => (
            <details
              key={faq.question}
              className="group rounded-2xl border-[1.5px] border-[#E5DFD3] bg-white p-5 transition-colors open:border-[#0B3E26] open:shadow-[3px_3px_0_#0B3E26]"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold text-[#141514]">
                {faq.question}
                <span
                  aria-hidden="true"
                  className="text-xl text-[#EA580C] transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 text-[15px] leading-relaxed text-[#555655]">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
