import { X } from "lucide-react";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export interface LabelDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

/**
 * The account screens' light dialog surface (white card, cream-free, Bricolage title) over the
 * shadcn dialog, whose own surface follows the app's dark theme.
 */
export function LabelDialog({
  open,
  onClose,
  title,
  description,
  children,
  className,
}: LabelDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent
        showClose={false}
        className={cn(
          "max-h-[calc(100dvh-2rem)] max-w-md gap-0 overflow-y-auto rounded-[1.75rem] border-none bg-white p-5 font-body text-charcoal shadow-[0_24px_64px_rgb(29_30_27/0.18)] sm:p-6",
          className,
        )}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-1">
            <DialogTitle className="font-display text-xl font-extrabold tracking-tight text-charcoal">
              {title}
            </DialogTitle>
            {description && (
              <DialogDescription className="text-sm leading-relaxed text-stone">
                {description}
              </DialogDescription>
            )}
          </div>
          <DialogClose
            aria-label="Close"
            className="pressable -mt-1 -mr-1 inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-sand text-charcoal outline-none hover:bg-charcoal/10 focus-visible:ring-4 focus-visible:ring-ember/30"
          >
            <X className="size-4" aria-hidden="true" />
          </DialogClose>
        </div>
        <div className="mt-4">{children}</div>
      </DialogContent>
    </Dialog>
  );
}
