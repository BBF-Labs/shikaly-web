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
import { Switch } from "@/components/ui/switch";
import type { IBranch, ICreateBranchRequest } from "@/interface";
import { DEFAULT_PHONE_REGION, describeRequestError, toE164 } from "@/lib";

export interface AddBranchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  businessName: string;
  countryCode: string | null;
  pending: boolean;
  error: unknown;
  onSubmit: (data: ICreateBranchRequest) => void;
  branch?: IBranch;
}

export function AddBranchDialog({
  open,
  onOpenChange,
  businessName,
  countryCode,
  pending,
  error,
  onSubmit,
  branch,
}: AddBranchDialogProps) {
  const regions = useRegionsQuery(countryCode ?? "");
  const countries = useCountriesQuery();
  const cityExample = countries.data?.find(
    (country) => country.code === countryCode,
  )?.city_example;
  const [name, setName] = useState(branch?.name ?? "");
  const [city, setCity] = useState(branch?.city ?? "");
  const [region, setRegion] = useState(branch?.region ?? "");
  const [phone, setPhone] = useState(branch?.phone ?? "");
  const [email, setEmail] = useState(branch?.email ?? "");
  const [code, setCode] = useState(branch?.code ?? "");
  const [digitalAddress, setDigitalAddress] = useState(branch?.digital_address ?? "");
  const [makeMain, setMakeMain] = useState(false);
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
      ...(branch
        ? {
            code: code.trim() || null,
            digital_address: digitalAddress.trim() || null,
            ...(makeMain ? { is_main: true } : {}),
          }
        : {}),
    });
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !pending && onOpenChange(next)}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-(--lp-ink,var(--ink))">
            {branch ? "Edit branch" : "Add a branch"}
          </DialogTitle>
          <DialogDescription className="text-sm text-(--lp-muted,var(--muted))">
            {branch ? `Change the details for ${branch.name}.` : `A new location for ${businessName}.`}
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

          {branch ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="edit-branch-code" className="mb-1.5 block text-sm font-semibold text-(--lp-ink,var(--ink))">
                    Short code
                  </label>
                  <Input
                    id="edit-branch-code"
                    value={code}
                    maxLength={20}
                    className="font-mono uppercase"
                    onChange={(event) => setCode(event.target.value.toUpperCase())}
                  />
                </div>
                <div>
                  <label htmlFor="edit-branch-address" className="mb-1.5 block text-sm font-semibold text-(--lp-ink,var(--ink))">
                    Digital address
                  </label>
                  <Input
                    id="edit-branch-address"
                    value={digitalAddress}
                    maxLength={50}
                    placeholder="GA-123-4567"
                    onChange={(event) => setDigitalAddress(event.target.value)}
                  />
                </div>
              </div>
              {branch.is_main ? (
                <p className="rounded-[1rem] bg-(--lp-surface) px-4 py-3 text-sm text-(--lp-muted)">This is your main branch.</p>
              ) : (
                <div className="flex items-center justify-between gap-4 rounded-[1rem] bg-(--lp-surface) px-4 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-(--lp-ink)">Make this the main branch</p>
                    <p className="text-sm text-(--lp-muted)">Your current main branch becomes a regular branch.</p>
                  </div>
                  <Switch label="Make this the main branch" checked={makeMain} onCheckedChange={setMakeMain} disabled={pending} />
                </div>
              )}
            </>
          ) : null}

          {error ? (
            <p role="alert" className="text-sm font-semibold text-destructive">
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
              {branch ? "Save changes" : "Add branch"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
