import { BrandLockup } from "@/components/layout";
import { cn } from "@/lib/utils";

/** Cream page with two soft brand discs, the wordmark top-left and one centred column. */
export function AuthCenteredLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative isolate min-h-dvh overflow-hidden bg-cream font-body">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 -right-36 -z-10 size-80 rounded-full bg-ember-soft sm:-top-52 sm:-right-40 sm:size-[35rem]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-36 -left-36 -z-10 size-72 rounded-full bg-mint sm:-bottom-36 sm:-left-40 sm:size-[26rem]"
      />

      <header className="px-5 pt-6 sm:px-10 sm:pt-8 lg:px-20">
        <BrandLockup size="md" />
      </header>

      <main className="flex flex-col items-center px-4 pt-8 pb-16 sm:pt-12">
        <div className="flex w-full max-w-[31.25rem] flex-col gap-6">{children}</div>
      </main>
    </div>
  );
}

/** The white rounded card that holds a centred form. */
export function AuthCard({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <section
      className={cn(
        "rounded-[1.75rem] bg-white px-5 py-9 shadow-[0_1px_2px_rgb(29_30_27/0.04)] sm:px-11 sm:py-11",
        className,
      )}
    >
      {children}
    </section>
  );
}
