"use client";

import {
  CreditCard,
  Handshake,
  LifeBuoy,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Scale,
  ShieldCheck,
  Store,
  type LucideIcon,
} from "lucide-react";

import { ChapterHero } from "@/components/landing/home/chapter-hero";
import { Contact } from "@/components/landing/home/contact";
import { Faq, type FaqItem } from "@/components/landing/home/faq";
import { PublicPageShell } from "@/components/layout";

interface Inbox {
  icon: LucideIcon;
  title: string;
  text: string;
  email: string;
  tone: string;
}

const INBOXES: Inbox[] = [
  {
    icon: LifeBuoy,
    title: "Help with Shikaly",
    text: "Something not working, or not sure how to do it? Start here.",
    email: "support@shikaly.app",
    tone: "bg-(--lp-ember) text-(--lp-ember-ink)",
  },
  {
    icon: Store,
    title: "Sales and bigger shops",
    text: "Enterprise plans, many branches, or a custom set-up.",
    email: "sales@shikaly.app",
    tone: "bg-(--lp-mint) text-(--lp-mint-ink)",
  },
  {
    icon: CreditCard,
    title: "Billing",
    text: "Payments, subscriptions and invoices.",
    email: "billing@shikaly.app",
    tone: "bg-(--lp-green) text-(--lp-green-ink)",
  },
  {
    icon: ShieldCheck,
    title: "Security",
    text: "Report a vulnerability or a problem with an account.",
    email: "security@shikaly.app",
    tone: "bg-(--lp-black) text-(--lp-black-ink)",
  },
  {
    icon: Scale,
    title: "Legal and privacy",
    text: "Terms, privacy, data requests and compliance.",
    email: "compliance@shikaly.app",
    tone: "bg-(--lp-surface) text-(--lp-ink)",
  },
  {
    icon: Handshake,
    title: "Partners",
    text: "Work with us, or anything that fits nowhere else.",
    email: "team@shikaly.app",
    tone: "bg-(--lp-ember) text-(--lp-ember-ink)",
  },
];

const FAQS: FaqItem[] = [
  {
    question: "How fast will you reply?",
    answer:
      "We aim to reply within one working day, Monday to Friday. For something urgent, call or message us on WhatsApp.",
  },
  {
    question: "Can I see Shikaly working before I sign up?",
    answer:
      "Yes. Use the chat above to book a 30-minute call with the team in Accra and we will show you the till working for what you sell.",
  },
  {
    question: "Which inbox should I use?",
    answer:
      "Pick the one that matches your question from the list above. If you are not sure, write to support@shikaly.app and we will pass it on.",
  },
];

export function ContactPageView() {
  return (
    <PublicPageShell>
      <main>
        <ChapterHero
          tone="mint"
          scene="contact"
          title="Talk to us."
          intro="Real people in Accra answer every message. Chat below, call, or write to the right inbox."
        />

        <Contact />

        <section className="p-2 pt-0">
          <h2
            data-reveal="0"
            className="lp-head px-4 py-10 text-[clamp(2.25rem,4.4vw,4.5rem)]"
          >
            Write to the right inbox
          </h2>
          <ul className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
            {INBOXES.map((inbox, i) => (
              <li
                key={inbox.email}
                data-reveal={String(i % 3)}
                className={`flex min-h-64 flex-col justify-between gap-8 rounded-[1.25rem] p-6 ${inbox.tone}`}
              >
                <inbox.icon className="size-9" aria-hidden="true" />
                <div>
                  <p className="text-[24px] leading-tight font-semibold">{inbox.title}</p>
                  <p className="mt-2 text-[18px]">{inbox.text}</p>
                  <a
                    href={`mailto:${inbox.email}`}
                    className="mt-3 inline-flex min-h-11 items-center text-[18px] font-semibold underline decoration-2 underline-offset-4"
                  >
                    {inbox.email}
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="grid gap-2 p-2 lg:grid-cols-3">
          <a
            data-reveal="0"
            href="tel:+233599835538"
            className="flex min-h-44 flex-col justify-between rounded-[1.25rem] bg-(--lp-green) p-6 text-(--lp-green-ink)"
          >
            <Phone className="size-8" aria-hidden="true" />
            <span>
              <span className="block text-[18px]">Call us</span>
              <span className="text-[24px] font-semibold">+233 59 983 5538</span>
            </span>
          </a>
          <a
            data-reveal="1"
            href="https://wa.me/233599835538"
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-44 flex-col justify-between rounded-[1.25rem] bg-(--lp-ember) p-6 text-(--lp-ember-ink)"
          >
            <MessageCircle className="size-8" aria-hidden="true" />
            <span>
              <span className="block text-[18px]">WhatsApp</span>
              <span className="text-[24px] font-semibold">Message the team</span>
            </span>
          </a>
          <div
            data-reveal="2"
            className="flex min-h-44 flex-col justify-between rounded-[1.25rem] bg-(--lp-surface) p-6"
          >
            <MapPin className="size-8" aria-hidden="true" />
            <span>
              <span className="block text-[18px]">Find us</span>
              <span className="text-[24px] font-semibold">Accra, Ghana</span>
              <a
                href="mailto:akwaaba@shikaly.app"
                className="mt-1 flex min-h-11 items-center gap-2 text-[18px] underline decoration-2 underline-offset-4"
              >
                <Mail className="size-4" aria-hidden="true" /> akwaaba@shikaly.app
              </a>
            </span>
          </div>
        </section>

        <Faq title="Before you write" items={FAQS} />
      </main>
    </PublicPageShell>
  );
}
