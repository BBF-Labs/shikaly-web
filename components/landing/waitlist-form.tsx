"use client";

import { useState } from "react";
import {
  CheckCircle2,
  ArrowRight,
  Store,
  Building2,
  Phone,
  Mail,
  User,
  MapPin,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const BUSINESS_CATEGORIES = [
  { id: "retail", label: "Retail & Mart" },
  { id: "supermarket", label: "Supermarket" },
  { id: "pharmacy", label: "Pharmacy & Health" },
  { id: "wholesale", label: "Wholesale & Distribution" },
  { id: "restaurant", label: "Food & Beverage" },
  { id: "electronics", label: "Electronics & Tech" },
];

const CITIES = [
  "Accra & Tema",
  "Kumasi",
  "Takoradi",
  "Cape Coast",
  "Tamale",
  "Other Region",
];

export function WaitlistForm() {
  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [category, setCategory] = useState("retail");
  const [city, setCity] = useState("Accra & Tema");
  const [branches, setBranches] = useState("1");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [queueNumber, setQueueNumber] = useState(148);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (
      !fullName.trim() ||
      !businessName.trim() ||
      !email.trim() ||
      !phone.trim()
    ) {
      setError("Please fill in all required fields to secure your invite.");
      return;
    }

    if (!email.includes("@") || !email.includes(".")) {
      setError("Please provide a valid email address.");
      return;
    }

    setIsSubmitting(true);

    // Simulated quick submission feedback with assigned queue number
    setTimeout(() => {
      setIsSubmitting(false);
      setQueueNumber(Math.floor(100 + Math.random() * 80));
      setIsSubmitted(true);
    }, 700);
  };

  if (isSubmitted) {
    return (
      <div className="relative overflow-hidden rounded-3xl border border-emerald-500/30 bg-linear-to-b from-emerald-950/40 via-background/60 to-background/80 p-8 text-center backdrop-blur-xl shadow-2xl shadow-emerald-950/50">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-500/30">
          <CheckCircle2 className="h-8 w-8 animate-bounce" />
        </div>

        <Badge className="mt-4 bg-emerald-500/10 text-emerald-300 border-emerald-500/20 text-xs px-3 py-1">
          INVITATION RESERVED · VIP PRIORITY #{queueNumber}
        </Badge>

        <h3 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Welcome to the Shikaly Cohort!
        </h3>

        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground leading-relaxed">
          Thank you,{" "}
          <span className="font-semibold text-foreground">{fullName}</span>!
          We’ve reserved VIP access for{" "}
          <span className="font-semibold text-foreground">{businessName}</span>{" "}
          ({city}). Our launch onboarding team will reach out to{" "}
          <span className="font-mono text-emerald-300">{phone}</span> as soon as
          your device onboarding slot opens.
        </p>

        <div className="mt-6 rounded-2xl border border-white/10 bg-white/2 p-4 text-left max-w-sm mx-auto">
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            Your Access Details
          </div>
          <div className="flex justify-between text-xs py-1 border-b border-white/5">
            <span className="text-muted-foreground">Queue Position:</span>
            <span className="font-mono font-bold text-emerald-400">
              #{queueNumber}
            </span>
          </div>
          <div className="flex justify-between text-xs py-1 border-b border-white/5">
            <span className="text-muted-foreground">Business:</span>
            <span className="font-medium text-white">{businessName}</span>
          </div>
          <div className="flex justify-between text-xs py-1">
            <span className="text-muted-foreground">Branch Allocation:</span>
            <span className="text-white">
              {branches} {branches === "1" ? "Branch" : "Branches"}
            </span>
          </div>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button
            type="button"
            variant="outline"
            className="w-full sm:w-auto border-white/10 hover:bg-white/5 text-xs text-white"
            onClick={() => setIsSubmitted(false)}
          >
            Register Another Location
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div
      id="waitlist"
      className="relative overflow-hidden rounded-3xl border border-white/10 bg-card/60 p-6 sm:p-10 backdrop-blur-2xl shadow-2xl shadow-black/40"
    >
      <div className="absolute -top-32 -left-32 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />

      <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-5">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
              <Store className="h-3.5 w-3.5" />
              <span>Priority Merchant Cohort</span>
            </div>
            <h3 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Request Your Early Access
            </h3>
          </div>
          <Badge
            variant="outline"
            className="border-emerald-500/30 bg-emerald-500/5 text-emerald-400 text-xs px-2.5 py-1"
          >
            Limited to 250 Pilot Merchants
          </Badge>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {error && (
            <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive-foreground">
              {error}
            </div>
          )}

          {/* Business Type Selector Pills */}
          <div>
            <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Business Category
            </Label>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {BUSINESS_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={cn(
                    "rounded-xl px-3.5 py-1.5 text-xs font-medium transition-all duration-200 border",
                    category === cat.id
                      ? "border-emerald-500/50 bg-emerald-500/20 text-emerald-300 shadow-sm shadow-emerald-500/10"
                      : "border-white/10 bg-white/2 text-muted-foreground hover:border-white/20 hover:text-white",
                  )}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Business Name */}
            <div>
              <Label
                htmlFor="business-name"
                className="text-xs font-medium text-foreground"
              >
                Business / Store Name *
              </Label>
              <div className="relative mt-1.5">
                <Store className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="business-name"
                  placeholder="e.g. Accra Central Pharmacy"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="pl-9 bg-white/3 border-white/10 text-white placeholder:text-muted-foreground/60 focus-visible:ring-emerald-500"
                  required
                />
              </div>
            </div>

            {/* Contact Person */}
            <div>
              <Label
                htmlFor="full-name"
                className="text-xs font-medium text-foreground"
              >
                Owner / Manager Name *
              </Label>
              <div className="relative mt-1.5">
                <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="full-name"
                  placeholder="e.g. Kofi Boateng"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="pl-9 bg-white/3 border-white/10 text-white placeholder:text-muted-foreground/60 focus-visible:ring-emerald-500"
                  required
                />
              </div>
            </div>

            {/* Phone */}
            <div>
              <Label
                htmlFor="phone"
                className="text-xs font-medium text-foreground"
              >
                Phone Number (WhatsApp) *
              </Label>
              <div className="relative mt-1.5">
                <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="phone"
                  placeholder="e.g. 024 123 4567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="pl-9 bg-white/3 border-white/10 text-white placeholder:text-muted-foreground/60 focus-visible:ring-emerald-500"
                  required
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <Label
                htmlFor="email"
                className="text-xs font-medium text-foreground"
              >
                Work Email *
              </Label>
              <div className="relative mt-1.5">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="kofi@business.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-9 bg-white/3 border-white/10 text-white placeholder:text-muted-foreground/60 focus-visible:ring-emerald-500"
                  required
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* City */}
            <div>
              <Label
                htmlFor="city"
                className="text-xs font-medium text-foreground"
              >
                Primary Location
              </Label>
              <div className="mt-1.5">
                <Select
                  value={city}
                  onValueChange={(val) => val && setCity(val)}
                >
                  <SelectTrigger
                    id="city"
                    className="w-full rounded-md border border-white/10 bg-[#121217] px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <SelectValue placeholder="Select primary location" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#121217] border-white/10 text-white">
                    {CITIES.map((c) => (
                      <SelectItem
                        key={c}
                        value={c}
                        className="text-white hover:bg-white/10 focus:bg-white/10"
                      >
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Branches count */}
            <div>
              <Label
                htmlFor="branches"
                className="text-xs font-medium text-foreground"
              >
                Number of Branches / Outlets
              </Label>
              <div className="mt-1.5">
                <Select
                  value={branches}
                  onValueChange={(val) => val && setBranches(val)}
                >
                  <SelectTrigger
                    id="branches"
                    className="w-full rounded-md border border-white/10 bg-[#121217] px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <SelectValue placeholder="Select branches" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#121217] border-white/10 text-white">
                    <SelectItem
                      value="1"
                      className="text-white hover:bg-white/10 focus:bg-white/10"
                    >
                      1 Location (Single Store)
                    </SelectItem>
                    <SelectItem
                      value="2-3"
                      className="text-white hover:bg-white/10 focus:bg-white/10"
                    >
                      2 - 3 Locations
                    </SelectItem>
                    <SelectItem
                      value="4-10"
                      className="text-white hover:bg-white/10 focus:bg-white/10"
                    >
                      4 - 10 Locations
                    </SelectItem>
                    <SelectItem
                      value="10+"
                      className="text-white hover:bg-white/10 focus:bg-white/10"
                    >
                      10+ Multi-Branch Chain
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-12 text-sm font-semibold bg-linear-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white shadow-lg shadow-emerald-500/25 transition-all duration-300"
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Securing Your Spot...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  Join Beta Waitlist & Lock Free Launch Hardware Setup
                  <ArrowRight className="h-4 w-4" />
                </span>
              )}
            </Button>
          </div>

          <p className="text-center text-[11px] text-muted-foreground">
            🔒 Strictly no commitment. Free 30-day hardware calibration & staff
            training included for cohort members.
          </p>
        </form>
      </div>
    </div>
  );
}
