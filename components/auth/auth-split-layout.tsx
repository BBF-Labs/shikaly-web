import { PUBLIC_INFO } from "@/lib";

export interface AuthSplitLayoutProps {
  /** Usually an `AuthBrandPanel`. */
  panel: React.ReactNode;
  children: React.ReactNode;
}

/** Brand panel on the left, form on the right; stacked (panel first, compact) below `lg`. */
export function AuthSplitLayout({ panel, children }: AuthSplitLayoutProps) {
  return (
    <div className="min-h-dvh bg-cream font-body lg:grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] lg:gap-6 lg:p-6">
      <div className="p-3 sm:p-4 lg:min-h-[calc(100dvh-3rem)] lg:p-0">{panel}</div>

      <main className="flex flex-col items-center justify-center px-5 pt-8 pb-10 sm:px-8 sm:pt-12 lg:px-10 lg:py-12">
        <div className="w-full max-w-[30rem]">{children}</div>
        <p className="mt-10 font-body text-xs text-stone lg:hidden">
          © {new Date().getFullYear()} {PUBLIC_INFO.COMPANY_NAME}
        </p>
      </main>
    </div>
  );
}
