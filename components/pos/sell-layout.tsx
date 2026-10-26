import { cn } from "@/lib/utils";

export interface SellLayoutProps {
  topBar: React.ReactNode;
  /** Left pane: search, categories, products. Replaced by `success` after a checkout. */
  catalogue: React.ReactNode;
  /** Right pane from `md` up. */
  cart: React.ReactNode;
  /** Phones: the bottom cart bar and its sheet. */
  mobileCart: React.ReactNode;
  /** The post-checkout view, which takes the whole body. */
  success?: React.ReactNode;
  /** A strip under the top bar (offline notice). */
  banner?: React.ReactNode;
  shortcutBar: React.ReactNode;
}

/**
 * The till's frame: a full-height, no-page-scroll layout. Tablet and desktop get two panes
 * (catalogue left, sale right); phones get one pane and a bottom cart bar.
 */
export function SellLayout({ topBar, catalogue, cart, mobileCart, success, banner, shortcutBar }: SellLayoutProps) {
  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-(--lp-bg) font-body text-(--lp-ink)">
      {topBar}
      {banner}
      {success ?? (
        <main
          id="main-content"
          className={cn(
            "grid min-h-0 flex-1 gap-3 p-3 sm:gap-4 sm:p-4",
            "md:grid-cols-[minmax(0,1fr)_22rem] lg:grid-cols-[minmax(0,1fr)_25rem] xl:grid-cols-[minmax(0,1fr)_27rem]",
          )}
        >
          <div className="flex min-h-0 flex-col">{catalogue}</div>
          <div className="hidden min-h-0 md:flex md:flex-col">{cart}</div>
        </main>
      )}
      {!success && mobileCart}
      {shortcutBar}
    </div>
  );
}
