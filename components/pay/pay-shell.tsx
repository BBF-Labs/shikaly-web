import { ShieldCheck } from "lucide-react";

import { AuthShell } from "@/components/auth/auth-shell";
import { BrandLockup } from "@/components/layout";

export function PayShell({ children }: { children: React.ReactNode }) {
  return (
    <AuthShell variant="app">
      <div className="flex min-h-dvh flex-col">
        <header className="w-full">
          <div className="mx-auto flex h-18 max-w-7xl items-center px-6 lg:px-12">
            <span className="lp-logo-on-dark items-center">
              <BrandLockup inverse size="md" />
            </span>
            <span className="lp-logo-on-light items-center">
              <BrandLockup size="md" />
            </span>
          </div>
        </header>
        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 px-6 py-6 pb-[max(4rem,env(safe-area-inset-bottom))] sm:py-10 lg:px-12">
          {children}
        </main>
      </div>
    </AuthShell>
  );
}

export function PayCard({ children }: { children: React.ReactNode }) {
  return (
    <section className="mx-auto flex w-full max-w-md flex-col gap-5 rounded-[1.25rem] bg-(--lp-surface) p-6 motion-safe:starting:translate-y-2 motion-safe:starting:opacity-0 motion-safe:transition-[opacity,translate] motion-safe:duration-300">
      {children}
    </section>
  );
}

export function PayFooter() {
  return (
    <p className="flex items-center justify-center gap-1.5 text-sm text-(--lp-muted)">
      <ShieldCheck className="size-4" aria-hidden="true" />
      Payments are encrypted and processed securely · Powered by Shikaly
    </p>
  );
}
