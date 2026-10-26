import type { Metadata } from "next";

import { CookieSettingsLink } from "@/components/landing/home/cookie-settings-link";
import { LegalPage, type LegalSection } from "@/components/legal";

export const metadata: Metadata = {
  title: "Cookie policy",
  description: "Which cookies Shikaly uses, why, and how to change your choices.",
  alternates: { canonical: "/cookies" },
};

const SECTIONS: LegalSection[] = [
  {
    title: "What cookies are",
    paragraphs: [
      "Cookies are small files a website saves in your browser. We also use similar browser storage to remember things like your theme and whether you are signed in.",
    ],
  },
  {
    title: "The ones we always use",
    paragraphs: [
      "These keep Shikaly working and cannot be switched off. Without them you could not stay signed in or use the dashboard safely.",
    ],
    bullets: [
      "Sign-in and session cookies that keep your account secure.",
      "A saved choice for light or dark mode.",
      "A record of your cookie choices so we do not ask again.",
    ],
  },
  {
    title: "The ones you can choose",
    bullets: [
      "Usage statistics: help us see which pages are useful so we can improve them. Off unless you accept.",
      "Marketing: lets us measure our adverts. We do not use these today, and they stay off unless you accept.",
    ],
  },
  {
    title: "Changing your mind",
    paragraphs: [
      "You can change your choices at any time with the Cookie settings button in the footer or the button on this page. You can also clear cookies in your browser settings, but you will be signed out.",
    ],
  },
  {
    title: "Questions",
    bullets: ["Write to compliance@shikaly.app and we will reply."],
  },
];

export default function CookiesPage() {
  return (
    <LegalPage
      scene="cookies"
      title="Cookie policy"
      updated="26 October 2026"
      intro="What we store in your browser, and how to choose."
      sections={SECTIONS}
      after={
        <div
          data-reveal="0"
          className="flex flex-wrap items-center justify-between gap-4 rounded-[1.25rem] bg-(--lp-ember) p-6 text-(--lp-ember-ink) lg:p-8"
        >
          <p className="text-[24px] leading-tight font-semibold">
            Change your cookie choices
          </p>
          <CookieSettingsLink className="lp-btn h-14 cursor-pointer rounded-full bg-(--lp-black) px-7 text-[18px] font-medium text-(--lp-black-ink) hover:bg-[#2a2b2a]">
            Open cookie settings
          </CookieSettingsLink>
        </div>
      }
    />
  );
}
