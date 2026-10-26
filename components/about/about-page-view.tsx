"use client";

import { ChapterHero } from "@/components/landing/home/chapter-hero";
import { Contact } from "@/components/landing/home/contact";
import { Cowrie } from "@/components/landing/home/cowrie";
import { Cta } from "@/components/landing/home/cta";
import { About } from "@/components/landing/home/about";
import { PublicPageShell } from "@/components/layout";

const VALUES = [
  {
    title: "Built for real shops",
    body: "We start from a market stall, a pharmacy counter and a boutique till, not a boardroom. If it slows the queue, it does not ship.",
    tone: "bg-(--lp-green) text-(--lp-green-ink)",
  },
  {
    title: "Honest about money",
    body: "Every fee is shown before it is charged and every receipt adds up. Your records should match your account, to the pesewa.",
    tone: "bg-(--lp-black) text-(--lp-black-ink)",
  },
  {
    title: "Works when the network doesn't",
    body: "Connections drop and power cuts happen. Selling continues, and everything syncs without double counting when you are back online.",
    tone: "bg-(--lp-mint) text-(--lp-mint-ink)",
  },
];

export function AboutPageView() {
  return (
    <PublicPageShell>
      <main>
        <ChapterHero
          tone="ember"
          scene="about"
          title="Made for real shops."
          intro="Shikaly is point of sale, stock and mobile money in one place, built by BetaForge Labs for Ghanaian businesses."
        />

        <section className="grid gap-2 p-2 lg:grid-cols-12">
          <div
            data-reveal="0"
            className="flex flex-col justify-between gap-10 rounded-[1.25rem] bg-(--lp-surface) p-6 lg:col-span-7 lg:min-h-[60svh] lg:p-10"
          >
            <h2 className="lp-head text-[clamp(2.25rem,4.4vw,4.5rem)]">
              Why the cowrie?
            </h2>
            <div className="max-w-[52ch] space-y-4 text-[18px]">
              <p>
                Shika means money in Ga. The cowrie shell was Ghana&apos;s first
                currency, and kente is the cloth Ghana weaves its stories into.
                Our mark joins the two: the oldest way of paying with the way a
                trade is passed down.
              </p>
              <p>
                We started with a single pharmacy and one test: a full week of
                real sales, including hours with no internet, ending with cash
                that matched and not one order lost or counted twice. That week
                is still how we judge every release.
              </p>
            </div>
          </div>
          <div
            data-reveal="2"
            className="relative flex items-center justify-center overflow-hidden rounded-[1.25rem] bg-(--lp-mint) p-10 lg:col-span-5"
          >
            <Cowrie
              fill="var(--lp-ember)"
              slit="var(--lp-mint)"
              className="h-[min(28rem,60vw)] w-auto rotate-[12deg]"
            />
          </div>
        </section>

        <section aria-labelledby="values-title" className="p-2">
          <h2
            id="values-title"
            data-reveal="0"
            className="lp-head px-4 py-10 text-[clamp(2.25rem,4.4vw,4.5rem)]"
          >
            What we hold ourselves to
          </h2>
          <ul className="grid gap-2 md:grid-cols-3">
            {VALUES.map((value, i) => (
              <li
                key={value.title}
                data-reveal={String(i)}
                className={`flex min-h-72 flex-col justify-between gap-10 rounded-[1.25rem] p-6 ${value.tone}`}
              >
                <h3 className="text-[24px] leading-tight font-semibold">
                  {value.title}
                </h3>
                <p className="text-[18px]">{value.body}</p>
              </li>
            ))}
          </ul>
        </section>

        <About />
        <Contact />
        <Cta />
      </main>
    </PublicPageShell>
  );
}
