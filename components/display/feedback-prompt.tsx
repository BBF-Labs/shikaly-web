"use client";

import { Check, Star } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import type { IFeedbackSubmission } from "@/interface";
import { cn } from "@/lib/utils";

const TAGS: { value: string; label: string }[] = [
  { value: "fast", label: "Fast" },
  { value: "friendly", label: "Friendly" },
  { value: "clean", label: "Clean" },
  { value: "helpful", label: "Helpful" },
  { value: "slow", label: "Slow" },
  { value: "long_wait", label: "Long wait" },
  { value: "wrong_change", label: "Wrong change" },
  { value: "rude", label: "Rude" },
];

const TIMEOUT_SECONDS = 25;

export interface FeedbackPromptProps {
  servedBy: string | null;
  onSubmit: (body: IFeedbackSubmission) => Promise<void>;
  onDone: () => void;
}

export function FeedbackPrompt({ servedBy, onSubmit, onDone }: FeedbackPromptProps) {
  const [rating, setRating] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const [comment, setComment] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const doneRef = useRef(onDone);
  useLayoutEffect(() => {
    doneRef.current = onDone;
  });

  useEffect(() => {
    const timer = window.setTimeout(() => doneRef.current(), sent ? 3500 : TIMEOUT_SECONDS * 1000);
    return () => window.clearTimeout(timer);
  }, [sent, rating, tags, comment]);

  const submit = async () => {
    if (rating === 0) return;
    setSending(true);
    try {
      await onSubmit({ rating, tags, ...(comment.trim() ? { comment: comment.trim() } : {}) });
    } catch {
      // A failed send should never trap the customer on this screen.
    } finally {
      setSent(true);
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div className="flex flex-col items-center gap-4 text-center" aria-live="polite">
        <span className="grid size-20 place-items-center rounded-full bg-(--lp-mint) text-(--lp-mint-ink)">
          <Check className="size-10" strokeWidth={3} aria-hidden="true" />
        </span>
        <h2 className="text-4xl font-semibold tracking-tight">Thanks for your feedback</h2>
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-6 text-center">
      <div className="space-y-1.5">
        <h2 className="text-4xl font-semibold tracking-tight">{servedBy ? `How was your service from ${servedBy}?` : "How was your service today?"}</h2>
        <p className="text-xl text-(--lp-muted)">Tap a star. It only takes a moment.</p>
      </div>
      <div role="radiogroup" aria-label="Rating" className="flex gap-2">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={rating === value}
            aria-label={`${value} star${value === 1 ? "" : "s"}`}
            onClick={() => setRating(value)}
            className="grid size-16 place-items-center rounded-full outline-none transition-transform focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30 active:scale-[0.97] motion-reduce:transition-none"
          >
            <Star className={cn("size-12", value <= rating ? "fill-(--lp-ember) text-(--lp-ember)" : "text-(--lp-raise)")} aria-hidden="true" />
          </button>
        ))}
      </div>

      {rating > 0 && (
        <>
          <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="What stood out">
            {TAGS.map((tag) => (
              <button
                key={tag.value}
                type="button"
                aria-pressed={tags.includes(tag.value)}
                onClick={() => setTags((current) => (current.includes(tag.value) ? current.filter((value) => value !== tag.value) : [...current, tag.value].slice(0, 5)))}
                className={cn(
                  "h-12 rounded-full px-5 text-base font-semibold outline-none transition-[background-color,transform] focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30 active:scale-[0.97]",
                  tags.includes(tag.value) ? "bg-(--lp-ink) text-(--lp-bg)" : "bg-(--lp-raise) text-(--lp-ink) hover:bg-(--lp-black)",
                )}
              >
                {tag.label}
              </button>
            ))}
          </div>
          <textarea
            value={comment}
            maxLength={300}
            onChange={(event) => setComment(event.target.value)}
            placeholder="Anything else? (optional)"
            aria-label="Anything else? (optional)"
            rows={2}
            className="w-full resize-none rounded-[1.25rem] border-0 bg-(--lp-raise) p-4 text-base text-(--lp-ink) outline-none focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30"
          />
        </>
      )}

      <div className="flex w-full gap-3">
        <Button type="button" variant="outline" onClick={onDone} className="h-16 flex-1 text-lg">
          Skip
        </Button>
        <Button type="button" variant="accent" pending={sending} disabled={rating === 0} onClick={() => void submit()} className="h-16 flex-1 text-lg">
          Send
        </Button>
      </div>
    </div>
  );
}
