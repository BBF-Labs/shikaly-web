"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";

import { ShikalyLogo } from "@/components/brand/shikaly-logo";
import { Button, ButtonLink } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";

import { LP_BUTTON_GOLD } from "./button-styles";

const LINKS = [
  { label: "Features", href: "/#features" },
  { label: "Pricing", href: "/pricing" },
  { label: "Download", href: ROUTES.DOWNLOAD },
  { label: "About", href: "/about" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

const SCROLL_DELTA = 8;

export interface LandingNavProps {
  signedIn: boolean;
  userName?: string | null;
  onSignOut: () => void;
  tillLocked?: boolean;
}

export function LandingNav({ signedIn, userName, onSignOut, tillLocked = false }: LandingNavProps) {
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const openRef = useRef(false);
  const hiddenRef = useRef(false);

  const firstName = userName?.trim().split(/\s+/)[0] ?? "";

  const applyHidden = (hide: boolean) => {
    const header = headerRef.current;
    if (!header || hiddenRef.current === hide) return;
    hiddenRef.current = hide;
    header.style.transform = hide ? "translateY(-120%)" : "translateY(0)";
    if (hide) header.setAttribute("inert", "");
    else header.removeAttribute("inert");
  };

  useEffect(() => {
    openRef.current = open;
    if (open) applyHidden(false);
  }, [open]);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const y = Math.max(0, Math.min(window.scrollY, max));
      if (Math.abs(y - last) < SCROLL_DELTA) return;
      applyHidden(y > last && y > 160 && !openRef.current);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const linkClass =
    "rounded-full px-4 py-2 text-[18px] font-medium whitespace-nowrap text-(--lp-black-ink) transition-colors duration-150 hover:bg-(--lp-black-ink)/10";

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-50 px-2 pt-2 transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]"
    >
      <div className="flex h-16 items-center justify-between gap-4 rounded-full bg-(--lp-black) px-6">
        <Link href="/" aria-label="Shikaly home" className="shrink-0">
          <ShikalyLogo size="md" inverse className="lp-logo-on-dark" />
          <ShikalyLogo size="md" className="lp-logo-on-light" />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {LINKS.map((link) => (
            <Link key={link.label} href={link.href} className={linkClass}>
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          {signedIn ? (
            <>
              <button
                type="button"
                onClick={onSignOut}
                className={`${linkClass} max-w-[14rem] cursor-pointer truncate`}
              >
                Sign out{firstName ? ` (${firstName})` : ""}
              </button>
              <ButtonLink
                href={ROUTES.DASHBOARD}
                variant="default"
                className={`${LP_BUTTON_GOLD} h-11 text-[18px]`}
              >
                Open dashboard
              </ButtonLink>
            </>
          ) : (
            <>
              {tillLocked && (
                <Link href={ROUTES.TILL} className={linkClass}>
                  Return to till
                </Link>
              )}
              <Link href={ROUTES.SIGN_IN} className={linkClass}>
                Sign in
              </Link>
              <ButtonLink
                href={ROUTES.SIGN_UP}
                variant="default"
                className={`${LP_BUTTON_GOLD} h-11 text-[18px]`}
              >
                Start free
              </ButtonLink>
            </>
          )}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-11 rounded-full text-(--lp-black-ink) hover:bg-(--lp-black-ink)/10 lg:hidden"
          aria-expanded={open}
          aria-controls="landing-mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={open ? "close" : "open"}
              initial={{ opacity: 0, filter: "blur(2px)", scale: 0.9 }}
              animate={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
              exit={{ opacity: 0, filter: "blur(2px)", scale: 0.9 }}
              transition={{ duration: 0.15, ease: [0.23, 1, 0.32, 1] }}
              className="flex"
            >
              {open ? <X className="size-6" /> : <Menu className="size-6" />}
            </motion.span>
          </AnimatePresence>
        </Button>
      </div>
      <AnimatePresence>
        {open && (
        <motion.nav
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.97 }}
          transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
          style={{ transformOrigin: "top" }}
          id="landing-mobile-menu"
          aria-label="Mobile"
          className="mt-2 flex flex-col gap-1 rounded-3xl bg-(--lp-black) p-6 lg:hidden"
        >
          {LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              onClick={() => setOpen(false)}
              className="py-3 text-2xl font-semibold text-(--lp-black-ink)"
            >
              {link.label}
            </Link>
          ))}
          {signedIn ? (
            <ButtonLink
              href={ROUTES.DASHBOARD}
              variant="default"
              onClick={() => setOpen(false)}
              className={`${LP_BUTTON_GOLD} mt-3`}
            >
              Open dashboard
            </ButtonLink>
          ) : (
            <>
              {tillLocked && (
                <Link
                  href={ROUTES.TILL}
                  onClick={() => setOpen(false)}
                  className="py-3 text-2xl font-semibold text-(--lp-black-ink)"
                >
                  Return to till
                </Link>
              )}
              <Link
                href={ROUTES.SIGN_IN}
                onClick={() => setOpen(false)}
                className="py-3 text-2xl font-semibold text-(--lp-black-ink)"
              >
                Sign in
              </Link>
              <ButtonLink
                href={ROUTES.SIGN_UP}
                variant="default"
                onClick={() => setOpen(false)}
                className={`${LP_BUTTON_GOLD} mt-3`}
              >
                Start free
              </ButtonLink>
            </>
          )}
        </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
