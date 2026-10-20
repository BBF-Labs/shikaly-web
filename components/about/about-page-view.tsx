"use client";

import {
  AboutSection,
  ContactSection,
  HeroicCTA,
  PageHero,
} from "@/components/landing";
import { PublicPageShell } from "@/components/layout";
import { LOGOS } from "@/lib/assets";

const VALUES = [
  {
    title: "Built for real shops",
    body: "We start from a market stall, a pharmacy counter and a boutique till, not a boardroom. If it slows the queue, it does not ship.",
  },
  {
    title: "Honest about money",
    body: "Every fee is shown before it is charged and every receipt adds up. Your records should match your account, to the pesewa.",
  },
  {
    title: "Works when the network doesn't",
    body: "Connections drop and power cuts happen. Selling continues, and everything syncs without double counting when you are back online.",
  },
];

export function AboutPageView() {
  return (
    <PublicPageShell>
      <main>
        <PageHero
          eyebrow="About us"
          title={
            <>
              Made for the shops that{" "}
              <span className="text-[#EA580C]">keep Ghana running.</span>
            </>
          }
          intro="Shikaly is point of sale, stock and mobile money in one place, built by BetaForge Labs for Ghanaian businesses."
        />

        <section className="bg-[#FAF7F2] py-16 sm:py-24">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-6 lg:grid-cols-12 lg:gap-16 lg:px-12">
            <div className="lg:col-span-7">
              <h2 className="text-3xl font-extrabold tracking-tight text-[#141514] sm:text-4xl">
                Why the cowrie?
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-[#2f332f]">
                Shika means money in Ga. The cowrie shell was Ghana&apos;s first
                currency, and kente is the cloth Ghana weaves its stories into.
                Our mark joins the two: the oldest way of paying with the way a
                trade is passed down.
              </p>
              <p className="mt-4 text-lg leading-relaxed text-[#2f332f]">
                We started with a single pharmacy and one test: a full week of
                real sales, including hours with no internet, ending with cash
                that matched and not one order lost or counted twice. That week
                is still how we judge every release.
              </p>
            </div>
            <div className="flex items-center justify-center rounded-3xl border-[1.5px] border-[#E5DFD3] bg-white p-10 shadow-[3px_3px_0_#0B3E26] lg:col-span-5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={LOGOS.PORTRAIT} alt="shikaly" className="h-56 w-auto" />
            </div>
          </div>
        </section>

        <section
          aria-labelledby="values-title"
          className="bg-[#FAF7F2] pb-16 sm:pb-24"
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-12">
            <h2
              id="values-title"
              className="mb-8 text-3xl font-extrabold tracking-tight text-[#141514] sm:text-4xl"
            >
              What we hold ourselves to
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {VALUES.map((value) => (
                <div
                  key={value.title}
                  className="rounded-3xl border-[1.5px] border-[#E5DFD3] bg-white p-7 transition-all hover:-translate-y-0.5 hover:border-[#0B3E26] hover:shadow-[3px_3px_0_#0B3E26]"
                >
                  <h3 className="text-xl font-extrabold tracking-tight text-[#0B3E26]">
                    {value.title}
                  </h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-[#555655]">
                    {value.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <AboutSection />
        <ContactSection />
        <HeroicCTA />
      </main>
    </PublicPageShell>
  );
}
