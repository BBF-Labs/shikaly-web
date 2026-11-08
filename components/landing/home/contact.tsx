"use client";

import { motion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { useContactRequestMutation } from "@/hooks/use-contact-request";

const WHATSAPP = "https://wa.me/233599835538";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_PHONE_DIGITS = 7;
const REPLY_DELAY_MS = 700;

type Field = "name" | "email" | "phone" | "message";

interface Step {
  field: Field;
  placeholder: string;
  maxLength: number;
  type: "text" | "email" | "tel";
  autoComplete: string;
}

const STEPS: Step[] = [
  { field: "name", placeholder: "Your name", maxLength: 60, type: "text", autoComplete: "name" },
  { field: "email", placeholder: "Your email", maxLength: 120, type: "email", autoComplete: "email" },
  { field: "phone", placeholder: "Phone number", maxLength: 20, type: "tel", autoComplete: "tel" },
  { field: "message", placeholder: "Pharmacy, clothes, groceries…", maxLength: 300, type: "text", autoComplete: "off" },
];

const ASKS = [
  "Hi, this is the Shikaly team in Accra. What should we call you?",
  "What email should we write to?",
  "And a phone number we can call?",
  "Last one: what do you sell?",
];

const EMAIL_RETRY = "That email does not look right. Please check it and try again.";
const PHONE_RETRY = "That number looks too short. Please check it and try again.";
const FAILED = "Sorry, that did not go through. Please try again, or message us on WhatsApp.";

interface Message {
  from: "team" | "you";
  text: string;
}

export function Contact() {
  const [messages, setMessages] = useState<Message[]>([{ from: "team", text: ASKS[0] }]);
  const [values, setValues] = useState<Partial<Record<Field, string>>>({});
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const [done, setDone] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const request = useContactRequestMutation();
  const step = Object.keys(values).length;
  const current = STEPS[Math.min(step, STEPS.length - 1)];

  useEffect(() => {
    const box = endRef.current?.parentElement;
    if (box) box.scrollTop = box.scrollHeight;
  }, [messages, typing]);

  const reply = (text: string, after?: () => void) => {
    setTyping(true);
    window.setTimeout(() => {
      setTyping(false);
      setMessages((m) => [...m, { from: "team", text }]);
      after?.();
    }, REPLY_DELAY_MS);
  };

  const whatsAppUrl = (): string => {
    const text = `Hello Shikaly, I would like a demo.\nName: ${values.name ?? ""}\nI sell: ${values.message ?? ""}`;
    try {
      return `${WHATSAPP}?text=${encodeURIComponent(text)}`;
    } catch {
      return WHATSAPP;
    }
  };

  const submit = (all: Partial<Record<Field, string>>) => {
    setTyping(true);
    request.mutate(
      {
        name: all.name ?? "",
        email: all.email ?? "",
        phone: all.phone,
        message: all.message,
      },
      {
        onSuccess: () => {
          setTyping(false);
          setDone(true);
          setMessages((m) => [
            ...m,
            {
              from: "team",
              text: `Thank you, ${all.name}. We sent a confirmation to ${all.email} and will be in touch soon.`,
            },
          ]);
        },
        onError: () => {
          setTyping(false);
          setValues((v) => {
            const { message: _removed, ...rest } = v;
            return rest;
          });
          setMessages((m) => [...m, { from: "team", text: FAILED }]);
        },
      },
    );
  };

  const send = (event: FormEvent) => {
    event.preventDefault();
    const value = draft.trim();
    if (!value || typing || done) return;
    if (current.field === "email" && !EMAIL_PATTERN.test(value)) {
      setMessages((m) => [...m, { from: "you", text: value }, { from: "team", text: EMAIL_RETRY }]);
      setDraft("");
      return;
    }
    if (current.field === "phone" && value.replace(/\D/g, "").length < MIN_PHONE_DIGITS) {
      setMessages((m) => [...m, { from: "you", text: value }, { from: "team", text: PHONE_RETRY }]);
      setDraft("");
      return;
    }
    const all = { ...values, [current.field]: value };
    setValues(all);
    setDraft("");
    setMessages((m) => [...m, { from: "you", text: value }]);
    if (step + 1 < STEPS.length) {
      reply(step === 0 ? `Nice to meet you, ${value}. ${ASKS[1]}` : ASKS[step + 1]);
    } else {
      submit(all);
    }
  };

  return (
    <section
      id="contact"
      className="lp-chapter grid min-h-[90svh] scroll-mt-20 items-center gap-12 bg-(--lp-mint) px-5 py-16 text-(--lp-mint-ink) lg:grid-cols-2 lg:px-12"
    >
      <div data-reveal="0">
        <h2 className="text-[clamp(3rem,8vw,7.5rem)] leading-[0.92] font-semibold tracking-[-0.035em]">
          See it in your shop
        </h2>
        <p className="mt-6 max-w-[34ch] text-[18px]">
          Chat with our team in Accra. We will email you a confirmation and set
          up a 30-minute call to show you the till working for what you sell.
        </p>
        <p className="mt-4 text-[18px]">
          Or write to{" "}
          <a className="inline-flex min-h-11 items-center underline underline-offset-4" href="mailto:akwaaba@shikaly.app">
            akwaaba@shikaly.app
          </a>
          , or call{" "}
          <a className="inline-flex min-h-11 items-center underline underline-offset-4" href="tel:+233599835538">
            +233 59 983 5538
          </a>
          .
        </p>
      </div>
      <div
        data-reveal="2"
        className="flex h-[30rem] w-full max-w-[34rem] flex-col overflow-hidden rounded-[1.25rem] bg-(--lp-bg) text-(--lp-ink) lg:justify-self-end"
      >
        <div className="flex items-center gap-3 bg-(--lp-black) px-5 py-4 text-(--lp-black-ink)">
          <span aria-hidden="true" className="size-2.5 rounded-full bg-(--lp-green) ring-4 ring-(--lp-green)/30" />
          <p className="text-[18px] font-semibold">Shikaly team · Accra</p>
        </div>
        <div className="flex flex-1 flex-col gap-2.5 overflow-y-auto p-5" aria-live="polite">
          {messages.map((m, i) => (
            <motion.p
              key={i}
              initial={{ opacity: 0, scale: 0.92, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.26, ease: [0.23, 1, 0.32, 1] }}
              style={{ transformOrigin: m.from === "team" ? "bottom left" : "bottom right" }}
              className={`max-w-[85%] rounded-[1rem] px-4 py-2.5 text-[18px] [overflow-wrap:anywhere] ${
                m.from === "team"
                  ? "self-start bg-(--lp-surface)"
                  : "self-end bg-(--lp-black) text-(--lp-black-ink)"
              }`}
            >
              {m.text}
            </motion.p>
          ))}
          {typing && (
            <p role="status" className="self-start rounded-[1rem] bg-(--lp-surface) px-4 py-3">
              <span className="sr-only">The team is typing</span>
              {[0, 1, 2].map((d) => (
                <span
                  key={d}
                  aria-hidden="true"
                  className="lp-dots mx-0.5 inline-block size-2 rounded-full bg-(--lp-ink)"
                  style={{ animationDelay: `${d * 160}ms` }}
                />
              ))}
            </p>
          )}
          <div ref={endRef} />
        </div>
        <form onSubmit={send} className="flex gap-2 p-3">
          <label htmlFor="contact-chat" className="sr-only">
            {done ? "Message sent" : current.placeholder}
          </label>
          <input
            id="contact-chat"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            disabled={done || request.isPending}
            maxLength={current.maxLength}
            type={current.type}
            autoComplete={current.autoComplete}
            placeholder={done ? "We will be in touch" : current.placeholder}
            className="h-12 min-w-0 flex-1 rounded-full bg-(--lp-surface) px-5 text-[18px] outline-none focus-visible:bg-(--lp-raise) disabled:opacity-70"
          />
          <button
            type="submit"
            disabled={done || typing || !draft.trim()}
            aria-label="Send"
            className="lp-btn flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-(--lp-mint) text-(--lp-mint-ink) disabled:cursor-default disabled:opacity-40"
          >
            <ArrowUp className="size-5" />
          </button>
        </form>
        {(done || request.isError) && (
          <a
            href={whatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="lp-btn mx-3 mb-3 flex h-12 items-center justify-center rounded-full bg-(--lp-green) text-[18px] font-medium text-(--lp-green-ink)"
          >
            Chat on WhatsApp too
          </a>
        )}
      </div>
    </section>
  );
}
