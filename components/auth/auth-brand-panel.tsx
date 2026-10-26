import { BrandLockup } from "@/components/layout";
import { HeroScene, type HeroSceneKey } from "@/components/landing/home/hero-scene";
import { PUBLIC_INFO } from "@/lib";
import { cn } from "@/lib/utils";

const TONES = {
  ember: { panel: "bg-(--lp-ember) text-(--lp-ember-ink)", scene: "ember", pill: "bg-(--lp-ink) text-(--lp-bg)" },
  forest: { panel: "bg-(--lp-green) text-(--lp-green-ink)", scene: "green", pill: "bg-(--lp-ink) text-(--lp-bg)" },
  mint: { panel: "bg-(--lp-mint) text-(--lp-mint-ink)", scene: "mint", pill: "bg-(--lp-ink) text-(--lp-bg)" },
} as const;

export interface AuthBrandPanelProps {
  tone: keyof typeof TONES;
  eyebrow: React.ReactNode;
  title: React.ReactNode;
  scene?: HeroSceneKey;
  children?: React.ReactNode;
  className?: string;
}

/** The coloured half of a split account screen: wordmark, animated icon scene, a large headline and supporting content. */
export function AuthBrandPanel({
  tone,
  eyebrow,
  title,
  scene = "signin",
  children,
  className,
}: AuthBrandPanelProps) {
  const colours = TONES[tone];
  return (
    <section
      className={cn(
        "relative flex h-full w-full min-w-0 flex-col overflow-hidden rounded-[1.25rem] p-6 sm:p-8 lg:p-8 xl:p-10",
        colours.panel,
        className,
      )}
    >
      <BrandLockup size="md" wrapperClassName="relative z-10 self-start shrink-0" />

      <div className="relative min-h-44 flex-1 sm:min-h-56 lg:min-h-0">
        <HeroScene
          kind={scene}
          tone={colours.scene}
          className="pointer-events-none absolute inset-0"
        />
      </div>

      <div className="relative z-10 flex w-full min-w-0 flex-col gap-3 lg:gap-4">
        <p className={cn("w-fit rounded-full px-4 py-1.5 text-sm font-medium", colours.pill)}>{eyebrow}</p>
        <h2 className="max-w-xl font-display text-[2rem] leading-[1.02] font-semibold tracking-[-0.035em] text-balance sm:text-5xl lg:text-[2.75rem] xl:text-6xl">
          {title}
        </h2>
        {children && <div className="mt-1 hidden w-full min-w-0 md:block lg:mt-2">{children}</div>}
      </div>

      <p className="relative z-10 mt-6 hidden text-sm opacity-80 lg:block">
        © {new Date().getFullYear()} {PUBLIC_INFO.COMPANY_NAME}
      </p>
    </section>
  );
}
