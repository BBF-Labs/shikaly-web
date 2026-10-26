"use client";

import { LoaderCircle } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { describeRequestError } from "@/lib";

export interface CreateBusinessDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pending: boolean;
  error: unknown;
  onSubmit: (name: string) => void;
}

export function CreateBusinessDialog({
  open,
  onOpenChange,
  pending,
  error,
  onSubmit,
}: CreateBusinessDialogProps) {
  const [name, setName] = useState("");
  const trimmed = name.trim();

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (trimmed && !pending) onSubmit(trimmed);
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !pending && onOpenChange(next)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-(--lp-ink,var(--ink))">
            Create a new business
          </DialogTitle>
          <DialogDescription className="text-sm text-(--lp-muted,var(--muted))">
            Give it a name. You&apos;ll set up its category, location and
            payments next.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div>
            <label
              htmlFor="create-business-name"
              className="mb-1.5 block text-sm font-semibold text-(--lp-ink,var(--ink))"
            >
              Business name
            </label>
            <Input
              id="create-business-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Osu Mini Mart"
              maxLength={255}
              autoFocus
              required
            />
          </div>

          {error ? (
            <p role="alert" className="text-sm font-semibold text-red-600">
              {describeRequestError(error)}
            </p>
          ) : null}

          <DialogFooter className="mt-4 gap-2 sm:justify-end">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pending}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="dark"
              size="sm"
              disabled={!trimmed || pending}
            >
              {pending ? (
                <LoaderCircle className="animate-spin" aria-hidden="true" />
              ) : null}
              Create business
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
