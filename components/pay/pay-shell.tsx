import { ShieldCheck } from "lucide-react";

import { BrandLockup } from "@/components/layout";

export function PayShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-[#FAF7F2] font-body text-foreground dark:bg-background">
      <header className="sticky top-0 z-50 h-18 w-full border-b border-[#E5DFD3]/70 bg-[#FAF7F2]/90 backdrop-blur-xl dark:border-border dark:bg-background/90">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-6 lg:px-12">
          <BrandLockup size="md" />
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 px-6 py-8 pb-[max(4rem,env(safe-area-inset-bottom))] sm:py-12 lg:px-12">
        {children}
      </main>
    </div>
  );
}

export function PayCard({ children }: { children: React.ReactNode }) {
  return (
    <section className="mx-auto flex w-full max-w-md flex-col gap-5 rounded-[1.25rem] border-[1.5px] border-border bg-white p-5 shadow-[3px_3px_0_var(--ink)] dark:bg-card">
      {children}
    </section>
  );
}

export function PayFooter() {
  return (
    <p className="flex items-center justify-center gap-1.5 text-xs text-stone">
      <ShieldCheck className="size-3.5" aria-hidden="true" />
      Payments are encrypted and processed securely · Powered by Shikaly
    </p>
  );
}
