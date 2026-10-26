import { PASSWORD_STRENGTH_LABELS, type TPasswordStrength } from "@/lib";
import { cn } from "@/lib/utils";

const SEGMENTS = [1, 2, 3] as const;

const TONES: Record<TPasswordStrength, { bar: string; text: string }> = {
  0: { bar: "", text: "" },
  1: { bar: "bg-(--lp-danger)", text: "text-(--lp-danger)" },
  2: { bar: "bg-(--lp-ember)", text: "text-(--lp-ink)" },
  3: { bar: "bg-(--lp-green)", text: "text-(--lp-ink)" },
};

/** Three bars and a word for how strong the typed password is (`scorePassword`). */
export function PasswordStrengthMeter({
  strength,
  className,
}: {
  strength: TPasswordStrength;
  className?: string;
}) {
  const tone = TONES[strength];
  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      <div className="grid flex-1 grid-cols-3 gap-1.5" aria-hidden="true">
        {SEGMENTS.map((segment) => (
          <span
            key={segment}
            className={cn(
              "h-2 rounded-full bg-(--lp-raise) transition-colors",
              segment <= strength && tone.bar,
            )}
          />
        ))}
      </div>
      <p
        aria-live="polite"
        className={cn("min-w-[7.5rem] text-[15px] font-medium", tone.text)}
      >
        {PASSWORD_STRENGTH_LABELS[strength]}
      </p>
    </div>
  );
}
