"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState, type FormEvent } from "react";

import { useContactRequestMutation } from "@/hooks/use-contact-request";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const FIELD =
  "h-14 w-full rounded-[0.75rem] border-[1.5px] border-(--lp-ink)/35 bg-(--lp-surface) px-4 text-[18px] outline-none focus-visible:border-(--lp-ink)";

export interface ApplyFormProps {
  heading?: string;
  intro?: string;
  defaultInterest?: string;
  interestPlaceholder?: string;
}

export function ApplyForm({
  heading = "Tell us about you",
  intro = "Say what you do and what you would like to work on. We read every message, and you will get an email confirming we have it.",
  defaultInterest = "",
  interestPlaceholder = "What would you like to do? (for example, engineering)",
}: ApplyFormProps) {
  const request = useContactRequestMutation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [interest, setInterest] = useState(defaultInterest);
  const [link, setLink] = useState("");
  const [about, setAbout] = useState("");
  const sent = request.isSuccess;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const message = [interest && `Interested in: ${interest}`, link && `Link: ${link}`, about]
      .filter(Boolean)
      .join("\n");
    request.mutate({ name: name.trim(), email: email.trim(), message, topic: "careers" });
  };

  return (
        <section id="apply" className="grid scroll-mt-20 gap-2 p-2 lg:grid-cols-12">
          <div
            data-reveal="0"
            className="flex flex-col justify-between gap-8 rounded-[1.25rem] bg-(--lp-ember) p-6 text-(--lp-ember-ink) lg:col-span-5 lg:p-10"
          >
            <h2 className="lp-head text-[clamp(2.25rem,4vw,4rem)]">{heading}</h2>
            <p className="max-w-[34ch] text-[19px]">{intro}</p>
          </div>
          <div data-reveal="1" className="rounded-[1.25rem] bg-(--lp-black) p-6 text-(--lp-black-ink) lg:col-span-7 lg:p-10">
            <AnimatePresence mode="wait" initial={false}>
              {sent ? (
                <motion.div
                  key="sent"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3, ease: EASE_OUT }}
                  role="status"
                  className="flex min-h-80 flex-col justify-center gap-4"
                >
                  <p className="text-[clamp(1.75rem,3vw,3rem)] leading-tight font-semibold tracking-[-0.03em]">
                    Thank you, {name.trim().split(" ")[0]}.
                  </p>
                  <p className="max-w-[40ch] text-[19px]">
                    We sent a confirmation to {email}. If there is a fit, we will be in touch.
                  </p>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  onSubmit={submit}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="grid gap-3 text-(--lp-ink)"
                >
                  <label className="sr-only" htmlFor="career-name">Your name</label>
                  <input id="career-name" required maxLength={80} autoComplete="name" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} className={FIELD} />
                  <label className="sr-only" htmlFor="career-email">Your email</label>
                  <input id="career-email" required type="email" maxLength={120} autoComplete="email" placeholder="Your email" value={email} onChange={(e) => setEmail(e.target.value)} className={FIELD} />
                  <label className="sr-only" htmlFor="career-interest">What would you like to do?</label>
                  <input id="career-interest" maxLength={120} placeholder={interestPlaceholder} value={interest} onChange={(e) => setInterest(e.target.value)} className={FIELD} />
                  <label className="sr-only" htmlFor="career-link">Link to your work</label>
                  <input id="career-link" maxLength={200} inputMode="url" placeholder="Link to your work (optional)" value={link} onChange={(e) => setLink(e.target.value)} className={FIELD} />
                  <label className="sr-only" htmlFor="career-about">About you</label>
                  <textarea id="career-about" rows={4} maxLength={600} placeholder="A few lines about you" value={about} onChange={(e) => setAbout(e.target.value)} className="w-full rounded-[0.75rem] border-[1.5px] border-(--lp-ink)/35 bg-(--lp-surface) p-4 text-[18px] outline-none focus-visible:border-(--lp-ink)" />
                  {request.isError && (
                    <p role="alert" className="text-[17px] text-(--lp-black-ink)">
                      That did not go through. Please try again, or write to team@shikaly.app.
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={request.isPending}
                    className="lp-btn h-14 cursor-pointer rounded-full bg-(--lp-ember) px-7 text-[18px] font-medium text-(--lp-ember-ink) hover:brightness-105 disabled:opacity-60"
                  >
                    {request.isPending ? "Sending…" : "Send"}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </section>
  );
}
