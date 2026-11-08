import { BrandLockup } from "@/components/layout";
import { cn } from "@/lib/utils";

/** The page for one centred form: wordmark top-left, two soft colour discs behind. */
export function AuthCenteredLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative isolate min-h-dvh overflow-hidden bg-(--lp-bg) text-(--lp-ink)">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 -right-36 -z-10 size-80 rounded-full bg-(--lp-ember) opacity-35 sm:-top-52 sm:-right-40 sm:size-[35rem]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-36 -left-36 -z-10 size-72 rounded-full bg-(--lp-mint) sm:-bottom-36 sm:-left-40 sm:size-[26rem]"
      />

      <header className="px-5 pt-6 sm:px-10 sm:pt-8 lg:px-20">
        <BrandLockup size="md" />
      </header>

      <main className="flex flex-col items-center px-4 pt-8 pb-16 sm:pt-12">
        <div className="flex w-full max-w-[32rem] flex-col gap-6">{children}</div>
      </main>
    </div>
  );
}

/** The soft tile that holds a centred form. */
export function AuthCard({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-[1.25rem] bg-(--lp-surface) px-5 py-8 sm:px-10 sm:py-10", className)}>
      {children}
    </section>
  );
}
