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
import { PhoneInput } from "@/components/ui/phone-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCountriesQuery, useRegionsQuery } from "@/hooks/use-reference";
import type { ICreateBranchRequest } from "@/interface";
import { DEFAULT_PHONE_REGION, describeRequestError, toE164 } from "@/lib";

export interface AddBranchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  businessName: string;
  countryCode: string | null;
  pending: boolean;
  error: unknown;
  onSubmit: (data: ICreateBranchRequest) => void;
}

export function AddBranchDialog({
  open,
  onOpenChange,
  businessName,
  countryCode,
  pending,
  error,
  onSubmit,
}: AddBranchDialogProps) {
  const regions = useRegionsQuery(countryCode ?? "");
  const countries = useCountriesQuery();
  const cityExample = countries.data?.find(
    (country) => country.code === countryCode,
  )?.city_example;
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [region, setRegion] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const trimmed = name.trim();

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!trimmed || pending) return;
    onSubmit({
      name: trimmed,
      city: city.trim() || null,
      region: region || null,
      phone: toE164(phone, countryCode ?? DEFAULT_PHONE_REGION),
      email: email.trim() || null,
    });
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !pending && onOpenChange(next)}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-(--lp-ink,var(--ink))">
            Add a branch
          </DialogTitle>
          <DialogDescription className="text-sm text-(--lp-muted,var(--muted))">
            A new location for {businessName}.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="add-branch-name"
              className="mb-1.5 block text-sm font-semibold text-(--lp-ink,var(--ink))"
            >
              Branch name
            </label>
            <Input
              id="add-branch-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Osu Branch"
              maxLength={255}
              autoFocus
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="add-branch-region"
                className="mb-1.5 block text-sm font-semibold text-(--lp-ink,var(--ink))"
              >
                Region
              </label>
              <Select
                value={region}
                onValueChange={(value) => value && setRegion(value)}
              >
                <SelectTrigger id="add-branch-region">
                  <SelectValue placeholder="Select region" />
                </SelectTrigger>
                <SelectContent>
                  {(regions.data?.regions ?? []).map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label
                htmlFor="add-branch-city"
                className="mb-1.5 block text-sm font-semibold text-(--lp-ink,var(--ink))"
              >
                City / town
              </label>
              <Input
                id="add-branch-city"
                value={city}
                onChange={(event) => setCity(event.target.value)}
                placeholder={cityExample ?? "e.g. your city or town"}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="add-branch-phone"
                className="mb-1.5 block text-sm font-semibold text-(--lp-ink,var(--ink))"
              >
                Phone (optional)
              </label>
              <PhoneInput
                id="add-branch-phone"
                region={countryCode ?? DEFAULT_PHONE_REGION}
                value={phone}
                onChange={setPhone}
              />
            </div>
            <div>
              <label
                htmlFor="add-branch-email"
                className="mb-1.5 block text-sm font-semibold text-(--lp-ink,var(--ink))"
              >
                Email (optional)
              </label>
              <Input
                id="add-branch-email"
                type="email"
                inputMode="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
          </div>

          {error ? (
            <p role="alert" className="text-sm font-semibold text-red-600">
              {describeRequestError(error)}
            </p>
          ) : null}

          <DialogFooter className="gap-2 sm:justify-end">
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
              Add branch
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
