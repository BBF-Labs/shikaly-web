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
    <div className="min-h-dvh bg-cream font-body lg:h-dvh lg:max-h-dvh lg:overflow-hidden lg:grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] lg:gap-5 lg:p-4 xl:gap-6 xl:p-6">
      <div className="p-3 sm:p-4 lg:h-full lg:overflow-hidden lg:p-0">{panel}</div>

      <main
        className={cn(
          "flex flex-col items-center justify-center px-5 pt-8 pb-10 sm:px-8 sm:pt-12 lg:h-full lg:overflow-y-auto lg:px-8 lg:py-6 xl:px-12 xl:py-8",
          mainClassName,
        )}
      >
        <div className={cn("w-full max-w-md lg:max-w-[32rem] xl:max-w-[34rem]", contentClassName)}>
          {children}
        </div>
        <p className="mt-10 font-body text-xs text-stone lg:hidden">
          © {new Date().getFullYear()} {PUBLIC_INFO.COMPANY_NAME}
        </p>
      </main>
    </div>
  );
}
