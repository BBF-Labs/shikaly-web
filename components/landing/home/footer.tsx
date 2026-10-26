import Link from "next/link";
import { BackToTop } from "./back-to-top";
import { CookieSettingsLink } from "./cookie-settings-link";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "/#features" },
      { label: "Pricing", href: "/pricing" },
      { label: "Download", href: "/download" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Team", href: "/team" },
      { label: "Careers", href: "/careers" },
      { label: "Blog", href: "/blog" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
      { label: "Cookies", href: "/cookies" },
      { label: "Status", href: "/status" },
    ],
  },
];

const LETTERS = [
  { char: "s", tone: "text-(--lp-letter-ember)" },
  { char: "h", tone: "text-(--lp-letter-green)" },
  { char: "i", tone: "text-(--lp-letter-red)" },
  { char: "k", tone: "text-(--lp-letter-ember)" },
  { char: "a", tone: "text-(--lp-letter-green)" },
  { char: "l", tone: "text-(--lp-letter-red)" },
  { char: "y", tone: "text-(--lp-letter-ember)" },
];

export function Footer() {
  return (
    <footer className="lp-chapter flex min-h-[90svh] flex-col justify-between overflow-hidden bg-(--lp-black) pt-12 text-(--lp-black-ink)">
      <div className="lp-wrap grid gap-10 lg:grid-cols-12">
        <div data-reveal="0" className="lg:col-span-5">
          <p className="max-w-[16ch] text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.05] font-semibold tracking-[-0.035em]">
            The till that keeps selling.
          </p>
          <a
            href="mailto:akwaaba@shikaly.app"
            className="mt-6 inline-flex min-h-11 items-center text-[24px] underline decoration-2 underline-offset-8 transition-colors duration-150 hover:text-(--lp-letter-ember)"
          >
            akwaaba@shikaly.app
          </a>
          <a
            href="tel:+233599835538"
            className="mt-2 inline-flex min-h-11 items-center text-[18px] transition-colors duration-150 hover:text-(--lp-letter-ember)"
          >
            +233 59 983 5538
          </a>
          <p className="mt-2 text-[18px] opacity-80">Accra, Ghana</p>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-6 lg:col-start-7">
          {COLUMNS.map((col, i) => (
            <nav key={col.title} data-reveal={String(i + 1)} aria-label={col.title}>
              <p className="mb-2 text-[15px] opacity-90">{col.title}</p>
              <ul>
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="inline-flex min-h-11 items-center text-[18px] transition-colors duration-150 hover:text-(--lp-letter-ember)"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
                {col.title === "Legal" && (
                  <li>
                    <CookieSettingsLink className="inline-flex min-h-11 cursor-pointer items-center text-[18px] whitespace-nowrap transition-colors duration-150 hover:text-(--lp-letter-ember)">
                      Cookie settings
                    </CookieSettingsLink>
                  </li>
                )}
              </ul>
            </nav>
          ))}
        </div>
      </div>
      <div className="mt-16">
        <div className="lp-wrap flex items-center justify-between gap-4 pr-24 text-[15px] sm:pr-[var(--lp-pad)]">
          <p className="opacity-80">
            © {new Date().getFullYear()} Shikaly, a BetaForge Labs product
          </p>
          <BackToTop />
        </div>
        <p
          role="img"
          aria-label="Shikaly"
          className="lp-display -mb-[0.16em] mt-4 select-none text-center text-[27vw] leading-[0.78]"
        >
          {LETTERS.map((l, i) => (
            <span key={i} aria-hidden="true" className={`lp-letter ${l.tone}`}>
              {l.char}
            </span>
          ))}
        </p>
      </div>
    </footer>
  );
}
