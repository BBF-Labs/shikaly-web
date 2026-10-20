import { BrandLockup } from "@/components/layout";

export function PayShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-background font-body text-foreground">
      <header className="px-5 pt-[max(1.5rem,env(safe-area-inset-top))] sm:px-10">
        <BrandLockup size="md" />
      </header>
      <main className="mx-auto flex w-full max-w-md flex-col gap-5 px-4 pt-6 pb-[max(4rem,env(safe-area-inset-bottom))]">
        {children}
      </main>
    </div>
  );
}

export function PayCard({ children }: { children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-5 rounded-[1.25rem] border-[1.5px] border-border bg-white p-5 shadow-[3px_3px_0_var(--ink)] dark:bg-card">
      {children}
    </section>
  );
}
