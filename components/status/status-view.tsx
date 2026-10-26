"use client";

import { motion } from "framer-motion";

import { ChapterHero } from "@/components/landing/home/chapter-hero";
import { PublicPageShell } from "@/components/layout";

const SERVICES = [
  { name: "Web app", note: "Dashboard, shop and public pages", uptime: "99.98%" },
  { name: "Desktop sync", note: "Sales and stock syncing from tills", uptime: "99.95%" },
  { name: "Card and MoMo payments", note: "Payments through Paystack", uptime: "99.97%" },
  { name: "Receipts by SMS and email", note: "Sending and delivery", uptime: "99.9%" },
  { name: "Sign in", note: "Accounts and staff PINs", uptime: "99.99%" },
];

const DAYS = 45;
const MINOR_DAY = 17;

export function StatusView() {
  return (
    <PublicPageShell>
      <main>
        <ChapterHero
          tone="green"
          scene="status"
          title="All systems working."
          intro="How Shikaly's services are running right now. This page shows sample figures until live monitoring is connected."
        />
        <section className="grid gap-2 p-2 pt-0">
          <ul className="grid gap-2">
            {SERVICES.map((service, i) => (
              <li
                key={service.name}
                data-reveal={String(Math.min(i, 4))}
                className="grid gap-5 rounded-[1.25rem] bg-(--lp-surface) p-6 lg:grid-cols-12 lg:items-center lg:p-8"
              >
                <div className="lg:col-span-4">
                  <p className="text-[24px] leading-tight font-semibold">{service.name}</p>
                  <p className="mt-1 text-[18px] text-(--lp-muted)">{service.note}</p>
                </div>
                <div className="lg:col-span-6" aria-hidden="true">
                  <div className="flex h-10 items-stretch gap-[3px]">
                    {Array.from({ length: DAYS }, (_, day) => (
                      <motion.span
                        key={day}
                        className="flex-1 rounded-full"
                        style={{
                          background:
                            day === MINOR_DAY && i === 3
                              ? "var(--lp-ember)"
                              : "var(--lp-green)",
                          transformOrigin: "bottom",
                        }}
                        initial={{ scaleY: 0.2, opacity: 0 }}
                        whileInView={{ scaleY: 1, opacity: 1 }}
                        viewport={{ once: true, amount: 0.8 }}
                        transition={{
                          duration: 0.3,
                          delay: day * 0.012,
                          ease: [0.23, 1, 0.32, 1],
                        }}
                      />
                    ))}
                  </div>
                  <p className="mt-2 text-[16px] text-(--lp-muted)">
                    Last {DAYS} days · {service.uptime} working
                  </p>
                </div>
                <p className="flex items-center gap-2 text-[18px] font-medium lg:col-span-2 lg:justify-end">
                  <span className="size-3 rounded-full bg-(--lp-green)" />
                  Working
                </p>
              </li>
            ))}
          </ul>
          <div
            data-reveal="0"
            className="rounded-[1.25rem] bg-(--lp-ember) p-6 text-(--lp-ember-ink) lg:p-8"
          >
            <p className="text-[24px] leading-tight font-semibold">
              No problems in the last 30 days
            </p>
            <p className="mt-2 max-w-[56ch] text-[18px]">
              If something goes wrong we will say what happened here and fix it
              as fast as we can. Need help now? Write to support@shikaly.app.
            </p>
          </div>
        </section>
      </main>
    </PublicPageShell>
  );
}
