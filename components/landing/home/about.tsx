import type { ReactNode } from "react";
import Image from "next/image";

import { ButtonLink } from "@/components/ui/button";

import { LP_BUTTON_DARK } from "./button-styles";

interface PhotoTileProps {
  className: string;
  src: string;
  alt: string;
  caption: string;
  delay: string;
}

function PhotoTile({ className, src, alt, caption, delay }: PhotoTileProps) {
  return (
    <div
      data-reveal={delay}
      className={`lp-kenburns lp-loop relative aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-(--lp-raise) lg:aspect-auto ${className}`}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(min-width: 1024px) 50vw, 100vw"
        className="object-cover"
      />
      <p className="absolute bottom-4 left-4 rounded-full bg-(--lp-bg) px-4 py-1.5 text-[15px] font-medium text-(--lp-ink)">
        {caption}
      </p>
    </div>
  );
}

function TextTile({
  className,
  tone,
  children,
  delay,
}: {
  className: string;
  tone: string;
  children: ReactNode;
  delay: string;
}) {
  return (
    <div
      data-reveal={delay}
      className={`flex min-h-48 flex-col justify-between gap-8 rounded-[1.25rem] p-5 lg:min-h-0 lg:p-6 ${tone} ${className}`}
    >
      {children}
    </div>
  );
}

export function About() {
  return (
    <section
      id="about"
      className="lp-chapter scroll-mt-20 bg-(--lp-bg) p-2.5 text-(--lp-ink)"
    >
      <div className="grid grid-flow-dense auto-rows-auto grid-cols-2 gap-1.5 lg:auto-rows-[104px] lg:grid-cols-12 lg:gap-2">
        <div
          data-reveal="0"
          className="col-span-2 flex items-start p-5 lg:col-span-6 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:p-6"
        >
          <h2 className="lp-head text-[9vw] lg:text-[clamp(2.25rem,4vw,3.75rem)]">
            Built in Accra for shop counters
          </h2>
        </div>
        <PhotoTile
          className="col-span-2 row-span-2 lg:col-span-6 lg:col-start-7 lg:row-span-4 lg:row-start-1"
          src="/images/heroic-cta-banner.jpg"
          alt="Shop staff working together at a counter"
          caption="Shop staff in Accra"
          delay="1"
        />
        <TextTile
          className="col-span-2 lg:col-span-3 lg:col-start-1 lg:row-span-4 lg:row-start-3"
          tone="bg-(--lp-green) text-(--lp-green-ink)"
          delay="1"
        >
          <h3 className="text-[24px] font-semibold leading-tight">
            Your data is yours
          </h3>
          <p className="text-[18px]">
            Your sales, customers and stock records belong to you. We build to
            Ghana&apos;s Data Protection Commission rules and keep a trail of
            who did what.
          </p>
        </TextTile>
        <TextTile
          className="col-span-2 lg:col-span-3 lg:col-start-4 lg:row-span-4 lg:row-start-3"
          tone="bg-(--lp-ember) text-(--lp-ember-ink)"
          delay="2"
        >
          <h3 className="text-[24px] font-semibold leading-tight">
            Your money goes direct
          </h3>
          <p className="text-[18px]">
            Card and MoMo payments settle to your own Paystack account.
            Shikaly never holds your takings, in line with Act 915.
          </p>
        </TextTile>
        <PhotoTile
          className="lg:col-span-3 lg:col-start-7 lg:row-span-2 lg:row-start-5"
          src="/images/pharmacy-counter.jpg"
          alt="A pharmacist at a counter with a till"
          caption="Pharmacy"
          delay="2"
        />
        <PhotoTile
          className="lg:col-span-3 lg:col-start-10 lg:row-span-2 lg:row-start-5"
          src="/images/boutique-retail.jpg"
          alt="A boutique with clothes on rails"
          caption="Boutique"
          delay="3"
        />
        <PhotoTile
          className="lg:col-span-3 lg:col-start-1 lg:row-span-2 lg:row-start-7"
          src="/images/supermarket-counter.jpg"
          alt="A supermarket checkout counter"
          caption="Supermarket"
          delay="1"
        />
        <PhotoTile
          className="lg:col-span-3 lg:col-start-4 lg:row-span-2 lg:row-start-7"
          src="/images/student-seller.jpg"
          alt="A young seller with a phone"
          caption="Social seller"
          delay="2"
        />
        <TextTile
          className="col-span-2 lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-7"
          tone="bg-(--lp-mint) text-(--lp-mint-ink)"
          delay="3"
        >
          <p className="max-w-[30ch] text-[24px] font-semibold leading-tight">
            Made by BetaForge Labs, a small team in Accra.
          </p>
          <ButtonLink
            href="/about"
            variant="default"
            className={`${LP_BUTTON_DARK} w-fit`}
          >
            Read our story
          </ButtonLink>
        </TextTile>
      </div>
    </section>
  );
}
