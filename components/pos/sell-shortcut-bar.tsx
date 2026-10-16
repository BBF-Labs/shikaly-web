import { cn } from "@/lib/utils";

/** A key cap, e.g. F8. */
export function SellKbd({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        "inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-white px-1.5 font-body text-[0.6875rem] font-bold text-charcoal shadow-[0_1px_0_rgb(29_30_27/0.18)] ring-1 ring-charcoal/10",
        className,
      )}
    >
      {children}
    </kbd>
  );
}

const SHORTCUTS: { keys: string; label: string }[] = [
  { keys: "F2", label: "Search" },
  { keys: "F4", label: "Hold" },
  { keys: "F8", label: "Pay" },
  { keys: "F9", label: "Return" },
  { keys: "Esc", label: "Close" },
];

/** The keyboard hint strip along the bottom of the till (hidden on phones, which have no F-keys). */
export function SellShortcutBar({ className }: { className?: string }) {
  return (
    <div
      aria-label="Keyboard shortcuts"
      className={cn("hidden shrink-0 items-center gap-4 border-t border-charcoal/5 bg-sand px-4 py-2 text-xs text-stone md:flex print:hidden", className)}
    >
      {SHORTCUTS.map((shortcut) => (
        <span key={shortcut.keys} className="inline-flex items-center gap-1.5">
          <SellKbd>{shortcut.keys}</SellKbd>
          {shortcut.label}
        </span>
      ))}
      <span className="ml-auto">Scan a barcode any time: it goes straight into the sale.</span>
    </div>
  );
}
