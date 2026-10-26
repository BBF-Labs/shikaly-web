"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { MotionConfig, animate, motion } from "framer-motion";

import { CookieConsent } from "./cookie-consent";
import "./landing.css";

type Theme = "dark" | "light";

const STORAGE_KEY = "shikaly-landing-theme";
const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const REVEAL_DELAY_STEP = 0.07;
const THEME_FADE_MS = 320;

const useIsoLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

const OPTIONS: { value: Theme; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

export function LandingShell({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = new WeakSet<Element>();

    const reveal = (el: HTMLElement) => {
      const index = Number(el.getAttribute("data-reveal")) || 0;
      const finish = () => {
        if (el.classList.contains("is-in")) return;
        el.removeAttribute("data-pending");
        el.style.removeProperty("opacity");
        el.style.removeProperty("transform");
        el.classList.add("is-in");
      };
      const delay = index * REVEAL_DELAY_STEP;
      animate(
        el,
        { opacity: 1, transform: "translateY(0px)" },
        { duration: 0.52, delay, ease: EASE_OUT },
      ).then(finish, finish);
      window.setTimeout(finish, (delay + 0.52) * 1000 + 800);
    };

    const revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          revealObserver.unobserve(entry.target);
          reveal(entry.target as HTMLElement);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );

    const loopObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.classList.toggle("is-live", entry.isIntersecting);
        }
      },
      { rootMargin: "100px 0px" },
    );

    const watch = () => {
      root
        .querySelectorAll<HTMLElement>("[data-reveal]")
        .forEach((el) => {
          if (seen.has(el)) return;
          seen.add(el);
          if (reduce) return;
          el.setAttribute("data-pending", "");
          revealObserver.observe(el);
        });
      root.querySelectorAll<HTMLElement>(".lp-loop").forEach((el) => {
        if (el.dataset.watched) return;
        el.dataset.watched = "1";
        loopObserver.observe(el);
      });
    };

    const sweep = window.setTimeout(() => {
      root
        .querySelectorAll<HTMLElement>("[data-pending]")
        .forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight && rect.bottom > 0) {
            revealObserver.unobserve(el);
            reveal(el);
          }
        });
    }, 900);

    watch();
    let frame = 0;
    const mutations = new MutationObserver(() => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        watch();
      });
    });
    mutations.observe(root, { childList: true, subtree: true });

    return () => {
      window.clearTimeout(sweep);
      mutations.disconnect();
      if (frame) cancelAnimationFrame(frame);
      revealObserver.disconnect();
      loopObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    let next: Theme = window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "dark" || saved === "light") next = saved;
    } catch {
      next = next;
    }
    const handle = requestAnimationFrame(() => setTheme(next));
    return () => cancelAnimationFrame(handle);
  }, []);

  const choose = (value: Theme) => {
    const root = rootRef.current;
    if (root) {
      root.setAttribute("data-theme-changing", "");
      window.setTimeout(
        () => root.removeAttribute("data-theme-changing"),
        THEME_FADE_MS,
      );
    }
    setTheme(value);
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch {
      return;
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={rootRef}
        className="lp min-h-screen"
        data-theme={theme ?? undefined}
        data-motion=""
        style={{ colorScheme: theme ?? undefined }}
      >
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Albert+Sans:wght@400;500;600&display=swap"
          precedence="default"
        />
        {children}
        <CookieConsent />
        <div
          role="group"
          aria-label="Colour theme"
          className="fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-5 z-40 flex rounded-full bg-(--lp-black) p-1"
        >
          {OPTIONS.map((o) => (
            <button
              key={o.value}
              type="button"
              aria-pressed={theme === o.value}
              onClick={() => choose(o.value)}
              className="lp-btn relative h-11 cursor-pointer rounded-full px-4 text-[15px] font-medium text-(--lp-black-ink) hover:bg-(--lp-black-ink)/10"
            >
              <span className={theme === o.value ? "opacity-0" : ""}>
                {o.label}
              </span>
              {theme === o.value && (
                <motion.span
                  layoutId="lp-theme-pill"
                  className="absolute inset-0 flex items-center justify-center rounded-full bg-(--lp-ember) text-(--lp-ember-ink)"
                  transition={{ duration: 0.2, ease: [0.77, 0, 0.175, 1] }}
                >
                  {o.label}
                </motion.span>
              )}
            </button>
          ))}
        </div>
      </div>
    </MotionConfig>
  );
}
