import { PUBLIC_INFO } from "@/lib";
import { cn } from "@/lib/utils";

export interface AuthSplitLayoutProps {
  /** Usually an `AuthBrandPanel`. */
  panel: React.ReactNode;
  children: React.ReactNode;
  contentClassName?: string;
  mainClassName?: string;
}

/** Brand panel on the left, form on the right; stacked (panel first, compact) below `lg`. */
export function AuthSplitLayout({
  panel,
  children,
  contentClassName,
  mainClassName,
}: AuthSplitLayoutProps) {
  return (
    <div className="min-h-dvh bg-(--lp-bg) text-(--lp-ink) lg:h-dvh lg:max-h-dvh lg:overflow-hidden lg:grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] lg:gap-2 lg:p-2">
      <div className="w-full min-w-0 p-2 lg:h-full lg:overflow-hidden lg:p-0">{panel}</div>

      <main
        className={cn(
          "flex flex-col items-center justify-center lg:h-full lg:overflow-y-auto px-5 py-4 sm:px-8 sm:py-6 lg:px-8 lg:py-3 xl:px-12 xl:py-5 w-full min-w-0",
          mainClassName,
        )}
      >
        <div className={cn("w-full max-w-md my-auto lg:max-w-lg xl:max-w-136", contentClassName)}>
          {children}
        </div>
        <p className="mt-4 shrink-0 text-sm text-(--lp-muted) lg:hidden">
          © {new Date().getFullYear()} {PUBLIC_INFO.COMPANY_NAME}
        </p>
      </main>
    </div>
  );
}
