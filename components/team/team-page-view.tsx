"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, MapPin, UserPlus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { LP_BUTTON_DARK } from "@/components/landing/home/button-styles";
import { ChapterHero } from "@/components/landing/home/chapter-hero";
import { PublicPageShell } from "@/components/layout";
import { ButtonLink } from "@/components/ui/button";
import { TEAM, type ITeamMember } from "@/lib/team";

import { Avatar } from "./avatar";

const TONES = [
  "bg-(--lp-ember) text-(--lp-ember-ink)",
  "bg-(--lp-mint) text-(--lp-mint-ink)",
  "bg-(--lp-green) text-(--lp-green-ink)",
  "bg-(--lp-black) text-(--lp-black-ink)",
  "bg-(--lp-surface) text-(--lp-ink)",
];

const PRINCIPLES = [
  {
    title: "Small on purpose",
    body: "The people who scope your request are the people who build it, so nothing gets lost between a plan and the code.",
    tone: "bg-(--lp-green) text-(--lp-green-ink)",
  },
  {
    title: "Close to the counter",
    body: "We start from a pharmacy counter, a boutique till and a market stall, and test every release with real sales.",
    tone: "bg-(--lp-ember) text-(--lp-ember-ink)",
  },
  {
    title: "Based in Accra",
    body: "We answer in your time zone, in your language of business, and we know why mobile money matters.",
    tone: "bg-(--lp-mint) text-(--lp-mint-ink)",
  },
];

function MemberTile({ member, index }: { member: ITeamMember; index: number }) {
  const tone = TONES[index % TONES.length];
  const feature = index === 0;
  return (
    <motion.li
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.5, delay: (index % 3) * 0.08, ease: [0.23, 1, 0.32, 1] }}
      className={`relative min-h-[34rem] overflow-hidden rounded-[1.25rem] p-6 lg:p-8 ${tone} ${
        feature ? "md:col-span-2 lg:col-span-7 lg:min-h-[36rem]" : "lg:col-span-5"
      }`}
    >
      <div className="relative z-10 max-w-[64%] pb-44 lg:pb-0">
        <p
          className={`font-semibold tracking-[-0.035em] [overflow-wrap:anywhere] ${
            feature ? "text-[clamp(2rem,3.6vw,3.75rem)] leading-[1.02]" : "text-[clamp(1.75rem,2.6vw,2.5rem)] leading-tight"
          }`}
        >
          {member.name}
        </p>
        <p className="mt-4 inline-flex rounded-full bg-(--lp-ink) px-4 py-1.5 text-[17px] font-medium text-(--lp-bg)">
          {member.role}
        </p>
        {member.about && <p className="mt-5 max-w-[36ch] text-[19px] leading-snug">{member.about}</p>}
        {member.skills && member.skills.length > 0 && (
          <ul className="mt-4 flex max-w-[34rem] flex-wrap gap-2">
            {member.skills.map((skill) => (
              <li
                key={skill}
                className="rounded-full bg-(--lp-ink)/10 px-3.5 py-1.5 text-[16px] font-medium"
              >
                {skill}
              </li>
            ))}
          </ul>
        )}
        {member.link && (
          <a
            href={member.link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-[18px] font-semibold underline decoration-2 underline-offset-4"
          >
            {member.link.label}
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        )}
      </div>

      <span
        aria-hidden="true"
        className="absolute -right-[12%] -bottom-[18%] aspect-square w-[min(78%,26rem)] rounded-full bg-(--lp-bg)/55"
      />
      <motion.div
        className="absolute right-[4%] bottom-0 w-[min(44%,16rem)]"
        initial={{ y: 40, opacity: 0, scale: 0.92 }}
        whileInView={{ y: 0, opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        whileHover={{ rotate: -3, scale: 1.04 }}
        transition={{ duration: 0.5, delay: 0.1, ease: [0.23, 1, 0.32, 1] }}
      >
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
        >
          {member.photo ? (
            <Image
              src={member.photo}
              alt={member.name}
              width={256}
              height={256}
              quality={100}
              className="h-auto w-full"
            />
          ) : (
            <Avatar name={member.name} avatar={member.avatar} className="h-auto w-full" />
          )}
        </motion.div>
      </motion.div>

      <motion.span
        className="absolute right-[6%] top-[10%] flex items-center gap-2 rounded-full bg-(--lp-bg) px-4 py-2 text-[17px] font-medium text-(--lp-ink)"
        initial={{ opacity: 0, scale: 0.85 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.35, delay: 0.5, ease: [0.23, 1, 0.32, 1] }}
      >
        <MapPin className="size-4" aria-hidden="true" /> Accra
      </motion.span>
    </motion.li>
  );
}

function JoinTile({ index }: { index: number }) {
  return (
    <motion.li
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.5, delay: 0.1, ease: [0.23, 1, 0.32, 1] }}
      className={`flex min-h-[20rem] flex-col justify-between gap-8 rounded-[1.25rem] bg-(--lp-black) p-6 text-(--lp-black-ink) lg:p-8 ${
        index === 1 ? "lg:col-span-5" : "lg:col-span-4"
      }`}
    >
      <span className="flex size-14 items-center justify-center rounded-full bg-(--lp-ember) text-(--lp-ember-ink)">
        <UserPlus className="size-7" aria-hidden="true" />
      </span>
      <div>
        <p className="text-[clamp(1.75rem,2.6vw,2.5rem)] leading-tight font-semibold tracking-[-0.03em]">
          Your face could be here
        </p>
        <p className="mt-3 max-w-[32ch] text-[18px]">
          See where we are hiring, or tell us what you do.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link
            href="/careers"
            className="lp-btn inline-flex h-12 items-center rounded-full bg-(--lp-ember) px-6 text-[18px] font-medium text-(--lp-ember-ink)"
          >
            See careers
          </Link>
          <a
            href="mailto:team@shikaly.app?subject=Working%20with%20Shikaly"
            className="lp-btn inline-flex h-12 items-center rounded-full bg-(--lp-ink)/10 px-6 text-[18px] font-medium"
          >
            Write to the team
          </a>
        </div>
      </div>
    </motion.li>
  );
}

export function TeamPageView() {
  return (
    <PublicPageShell>
      <main>
        <ChapterHero
          tone="ember"
          scene="team"
          title="The people behind Shikaly."
          intro="A small team in Accra, building the till we wished every shop had."
        />

        <section className="p-2">
          <h2
            data-reveal="0"
            className="lp-head px-4 py-10 text-[clamp(2.25rem,4.4vw,4.5rem)]"
          >
            Meet the team
          </h2>
          <ul className="grid gap-2 md:grid-cols-2 lg:grid-cols-12">
            {TEAM.map((member, i) => (
              <MemberTile key={member.name} member={member} index={i} />
            ))}
            <JoinTile index={TEAM.length} />
          </ul>
        </section>

        <section className="p-2">
          <h2
            data-reveal="0"
            className="lp-head px-4 py-10 text-[clamp(2.25rem,4.4vw,4.5rem)]"
          >
            How we work
          </h2>
          <ul className="grid gap-2 md:grid-cols-3">
            {PRINCIPLES.map((item, i) => (
              <li
                key={item.title}
                data-reveal={String(i)}
                className={`flex min-h-72 flex-col justify-between gap-10 rounded-[1.25rem] p-6 ${item.tone}`}
              >
                <p className="text-[26px] leading-tight font-semibold">{item.title}</p>
                <p className="text-[18px]">{item.body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="p-2">
          <div
            data-reveal="0"
            className="flex flex-col items-start justify-between gap-6 rounded-[1.25rem] bg-(--lp-black) p-6 text-(--lp-black-ink) lg:flex-row lg:items-center lg:p-10"
          >
            <div>
              <p className="lp-head text-[clamp(2rem,3.4vw,3.5rem)]">Want to build with us?</p>
              <p className="mt-3 max-w-[44ch] text-[18px]">
                We are always glad to hear from people who care about shops, money and
                simple software. Tell us what you do.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <ButtonLink
                href="/careers"
                variant="default"
                className={`${LP_BUTTON_DARK} bg-(--lp-ember) text-(--lp-ember-ink) hover:bg-(--lp-ember)`}
              >
                See careers
              </ButtonLink>
              <ButtonLink
                href="mailto:team@shikaly.app?subject=Working%20with%20Shikaly"
                variant="default"
                className={`${LP_BUTTON_DARK} bg-(--lp-ink)/10 text-(--lp-black-ink) hover:bg-(--lp-ink)/20`}
              >
                Write to the team
              </ButtonLink>
            </div>
          </div>
        </section>
      </main>
    </PublicPageShell>
  );
}
