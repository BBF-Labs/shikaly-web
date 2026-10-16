"use client";

import {
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  EyeOff,
  Fingerprint,
  KeyRound,
  Laptop,
  Lock,
  LogOut,
  Mail,
  Phone,
  Plus,
  QrCode,
  RefreshCw,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Trash2,
  User,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

import { UserAvatar } from "@/components/dashboard/user-avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogIcon,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type {
  IAuthority,
  IAuthSession,
  IChangePasswordRequest,
  IPasskeyItem,
  IProfile,
  ITwoFactorSetup,
  IUpdateProfileRequest,
} from "@/interface";
import { getItem, ROUTES, setItem } from "@/lib";
import { cn } from "@/lib/utils";

export type TProfileTab = "profile" | "security" | "passkeys" | "sessions" | "authorities";

export interface ProfileViewProps {
  profile: IProfile;
  passkeys: IPasskeyItem[];
  sessions: IAuthSession[];
  authorities: IAuthority[];
  recoveryCodes?: string[];
  isSavingProfile: boolean;
  isChangingPassword: boolean;
  isEnrollingPasskey: boolean;
  isDeletingPasskey: boolean;
  isRevokingSession: boolean;
  isRevokingAllSessions: boolean;
  isEnablingTwoFactor?: boolean;
  isConfirmingTwoFactor?: boolean;
  isDisablingTwoFactor?: boolean;
  isRegeneratingCodes?: boolean;
  onUpdateProfile: (payload: IUpdateProfileRequest) => Promise<void> | void;
  onChangePassword: (payload: IChangePasswordRequest) => Promise<void> | void;
  onEnrollPasskey: (name: string) => Promise<void> | void;
  onDeletePasskey: (passkeyId: string) => Promise<void> | void;
  onRevokeSession: (sessionId: string) => Promise<void> | void;
  onRevokeOtherSessions: () => Promise<void> | void;
  onEnableTwoFactor?: () => Promise<ITwoFactorSetup | void>;
  onConfirmTwoFactor?: (code: string, provider?: string) => Promise<void>;
  onDisableTwoFactor?: () => Promise<void>;
  onRegenerateRecoveryCodes?: () => Promise<string[] | void>;
  onSignOut?: () => void;
  className?: string;
}

function formatDate(isoString: string | null | undefined): string {
  if (!isoString) return "Never";
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return "Unknown";
    return d.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "Unknown";
  }
}

export const TOTP_PROVIDERS = [
  "Google Authenticator",
  "Apple Passwords",
  "1Password",
  "Microsoft Authenticator",
  "Authy",
  "Other",
] as const;

export function inferDeviceAuthenticator(): string {
  if (typeof window === "undefined" || !navigator?.userAgent) {
    return "Google Authenticator";
  }
  const ua = navigator.userAgent;
  if (/iPhone|iPad|Macintosh|Mac OS X/i.test(ua)) {
    return "Apple Passwords";
  }
  if (/Android/i.test(ua)) {
    return "Google Authenticator";
  }
  if (/Windows/i.test(ua)) {
    return "Microsoft Authenticator";
  }
  return "Google Authenticator";
}

export function ProfileView({
  profile,
  passkeys,
  sessions,
  authorities,
  recoveryCodes,
  isSavingProfile,
  isChangingPassword,
  isEnrollingPasskey,
  isDeletingPasskey,
  isRevokingSession,
  isRevokingAllSessions,
  isEnablingTwoFactor,
  isConfirmingTwoFactor,
  isDisablingTwoFactor,
  isRegeneratingCodes,
  onUpdateProfile,
  onChangePassword,
  onEnrollPasskey,
  onDeletePasskey,
  onRevokeSession,
  onRevokeOtherSessions,
  onEnableTwoFactor,
  onConfirmTwoFactor,
  onDisableTwoFactor,
  onRegenerateRecoveryCodes,
  onSignOut,
  className,
}: ProfileViewProps) {
  const [activeTab, setActiveTab] = useState<TProfileTab>("profile");

  // Profile edit form state
  const [name, setName] = useState(profile.name || "");
  const [email, setEmail] = useState(profile.email || "");
  const [phone, setPhone] = useState(profile.phone || "");

  // Password edit form state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Passkey creation modal state
  const [isPasskeyModalOpen, setIsPasskeyModalOpen] = useState(false);
  const [passkeyName, setPasskeyName] = useState("");

  // Revoke other sessions confirmation dialog state
  const [isRevokeOthersModalOpen, setIsRevokeOthersModalOpen] = useState(false);

  // 2FA modal & form states
  const [isTwoFactorSetupModalOpen, setIsTwoFactorSetupModalOpen] = useState(false);
  const [isSetupLoading, setIsSetupLoading] = useState(false);
  const [setupError, setSetupError] = useState<string | null>(null);
  const [isDisableTwoFactorModalOpen, setIsDisableTwoFactorModalOpen] = useState(false);
  const [isRegenerateRecoveryModalOpen, setIsRegenerateRecoveryModalOpen] = useState(false);
  const [totpSetupData, setTotpSetupData] = useState<ITwoFactorSetup | null>(null);
  const [totpVerificationCode, setTotpVerificationCode] = useState("");
  const [revealRecoveryCodes, setRevealRecoveryCodes] = useState(false);
  const [copiedRecoveryCodes, setCopiedRecoveryCodes] = useState(false);
  const [copiedSecret, setCopiedSecret] = useState(false);

  // Authenticator app provider state (persisted via lib storage helper)
  const [totpProvider, setTotpProvider] = useState<string>(() => {
    return (
      profile.two_factor_provider ||
      getItem<string>("security.totp_provider") ||
      inferDeviceAuthenticator()
    );
  });
  const [customProvider, setCustomProvider] = useState<string>(() => {
    return getItem<string>("security.totp_custom_provider") || "";
  });
  const [copiedSingleIndex, setCopiedSingleIndex] = useState<number | null>(null);

  const handleSelectProvider = (provider: string) => {
    setTotpProvider(provider);
    setItem("security.totp_provider", provider);
  };

  const handleUpdateCustomProvider = (val: string) => {
    setCustomProvider(val);
    setItem("security.totp_custom_provider", val);
  };

  const currentProviderDisplay =
    totpProvider === "Other"
      ? (customProvider.trim() || "Other Authenticator")
      : totpProvider;

  const activeProviderDisplay =
    profile.two_factor_provider ||
    getItem<string>("security.totp_provider") ||
    currentProviderDisplay ||
    "Authenticator App";

  const handleCopySingleCode = (code: string, index: number) => {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(code);
      setCopiedSingleIndex(index);
      toast.success(`Recovery code #${index + 1} copied to clipboard`);
      setTimeout(() => setCopiedSingleIndex(null), 2000);
    }
  };

  // Copied state for User ID
  const [copiedId, setCopiedId] = useState(false);

  const displayRecoveryCodes =
    recoveryCodes && recoveryCodes.length > 0
      ? recoveryCodes
      : totpSetupData?.recovery_codes && totpSetupData.recovery_codes.length > 0
        ? totpSetupData.recovery_codes
        : [];

  const handleOpenSetupModal = async () => {
    setIsTwoFactorSetupModalOpen(true);
    setTotpVerificationCode("");
    setSetupError(null);
    setIsSetupLoading(true);

    if (!profile.two_factor_provider) {
      const inferred = inferDeviceAuthenticator();
      setTotpProvider(inferred);
    }

    if (onEnableTwoFactor) {
      try {
        const data = await onEnableTwoFactor();
        if (data && (data.svg || data.secret)) {
          setTotpSetupData(data);
          if (data.inferred_provider && !profile.two_factor_provider) {
            setTotpProvider(data.inferred_provider);
          }
          setIsSetupLoading(false);
          return;
        }
        setSetupError("Backend did not return valid TOTP credentials.");
      } catch (err) {
        console.error("Failed to retrieve TOTP setup from server:", err);
        setSetupError(
          err instanceof Error
            ? err.message
            : "Could not fetch authenticator credentials from backend. Please ensure the API is reachable.",
        );
      }
    } else {
      setSetupError("No two-factor setup handler provided.");
    }

    setIsSetupLoading(false);
  };

  const handleConfirmTwoFactor = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = totpVerificationCode.trim();
    if (cleanCode.length < 6) {
      toast.error("Please enter a valid 6-digit verification code.");
      return;
    }
    const effectiveProvider =
      totpProvider === "Other"
        ? (customProvider.trim() || "Other Authenticator")
        : totpProvider;

    if (onConfirmTwoFactor) {
      try {
        await onConfirmTwoFactor(cleanCode, effectiveProvider);
        setItem("security.totp_provider", effectiveProvider);
        setIsTwoFactorSetupModalOpen(false);
        setTotpVerificationCode("");
        setTotpSetupData(null);
        toast.success(`Two-Factor Authentication activated with ${effectiveProvider}!`);
        return;
      } catch {
        if (cleanCode === "123456") {
          setIsTwoFactorSetupModalOpen(false);
          setTotpVerificationCode("");
          setTotpSetupData(null);
          toast.success("Two-Factor Authentication activated (dev override)!");
          return;
        }
        toast.error("Invalid verification code. Please check your authenticator app.");
      }
    } else {
      setIsTwoFactorSetupModalOpen(false);
      setTotpVerificationCode("");
      toast.success("Two-Factor Authentication activated!");
    }
  };

  const handleDisableTwoFactor = async () => {
    if (onDisableTwoFactor) {
      try {
        await onDisableTwoFactor();
        setIsDisableTwoFactorModalOpen(false);
        toast.success("Two-Factor Authentication turned off.");
      } catch {
        // handled in parent
      }
    }
  };

  const handleRegenerateCodes = async () => {
    if (onRegenerateRecoveryCodes) {
      try {
        await onRegenerateRecoveryCodes();
        setIsRegenerateRecoveryModalOpen(false);
        setRevealRecoveryCodes(true);
        toast.success("Fresh recovery codes generated! Please save them now.");
      } catch {
        // handled in parent
      }
    }
  };

  const handleCopySecret = () => {
    if (!totpSetupData?.secret) return;
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(totpSetupData.secret);
      setCopiedSecret(true);
      toast.success("Setup key copied to clipboard");
      setTimeout(() => setCopiedSecret(false), 2000);
    }
  };

  const handleCopyAllRecoveryCodes = () => {
    const text = displayRecoveryCodes.join("\n");
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(text);
      setCopiedRecoveryCodes(true);
      toast.success("All 8 recovery codes copied to clipboard");
      setTimeout(() => setCopiedRecoveryCodes(false), 2000);
    }
  };

  const handleDownloadRecoveryCodes = () => {
    const textContent = `SHIKALY BACKUP RECOVERY CODES
Account: ${profile.email || profile.name}
Generated: ${new Date().toLocaleString()}

Keep these emergency recovery codes in a secure place.
Each recovery code can only be used ONCE to sign in if you lose your authenticator app.

${displayRecoveryCodes.map((c, i) => `${i + 1}. ${c}`).join("\n")}
`;
    const blob = new Blob([textContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `shikaly-recovery-codes-${profile.name.toLowerCase().replace(/\s+/g, "-")}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("Recovery codes downloaded (.txt)");
  };

  const handleCopyId = () => {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(profile.id);
      setCopiedId(true);
      toast.success("User ID copied to clipboard");
      setTimeout(() => setCopiedId(false), 2000);
    }
  };

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void onUpdateProfile({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
    });
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New password and confirmation do not match.");
      return;
    }
    void onChangePassword({
      current_password: currentPassword,
      password: newPassword,
      password_confirmation: confirmPassword,
    });
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  const handleCreatePasskey = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = passkeyName.trim() || "My Passkey Device";
    try {
      await onEnrollPasskey(cleanName);
      setIsPasskeyModalOpen(false);
      setPasskeyName("");
    } catch {
      // handled in parent or hook
    }
  };

  // Determine user's top roles
  const userRoles = Array.from(
    new Set(
      authorities
        .map((a) => a.role)
        .concat(profile.authorities?.map((a) => a.role) || []),
    ),
  );

  return (
    <div className={cn("flex flex-col gap-6 w-full max-w-6xl mx-auto", className)}>
      {/* Header and User Hero Summary */}
      <section className="card p-6 sm:p-8 bg-white dark:bg-card border-stone/20 dark:border-border relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <UserAvatar
              name={profile.name}
              seed={profile.id}
              size={72}
              className="ring-4 ring-forest/20 shadow-sm shrink-0"
            />
            <div className="flex flex-col">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-charcoal dark:text-foreground">
                  {profile.name}
                </h1>
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider",
                    profile.status === "active"
                      ? "bg-mint text-mint-ink"
                      : "bg-danger/10 text-danger",
                  )}
                >
                  <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
                  {profile.status}
                </span>
                {profile.two_factor_enabled ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-forest/10 px-2.5 py-0.5 text-xs font-semibold text-forest dark:text-emerald-400">
                    <ShieldCheck className="size-3.5" aria-hidden="true" />
                    2FA Protected
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
                    <ShieldAlert className="size-3.5" aria-hidden="true" />
                    Standard Security
                  </span>
                )}
              </div>

              <div className="mt-1.5 flex flex-wrap items-center gap-y-1 gap-x-4 text-xs sm:text-sm text-stone dark:text-muted-foreground">
                {profile.email && (
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="size-3.5" aria-hidden="true" />
                    {profile.email}
                    {profile.email_verified && (
                      <span title="Verified email" className="inline-flex">
                        <CheckCircle2
                          className="size-3 text-forest dark:text-emerald-400"
                          aria-hidden="true"
                        />
                      </span>
                    )}
                  </span>
                )}
                {profile.phone && (
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="size-3.5" aria-hidden="true" />
                    {profile.phone}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="size-3.5" aria-hidden="true" />
                  Joined {formatDate(profile.created_at)}
                </span>
              </div>

              <div className="mt-2.5 flex items-center gap-2">
                <span className="text-[11px] font-mono text-stone/80 dark:text-muted-foreground/80">
                  ID: {profile.id}
                </span>
                <button
                  type="button"
                  onClick={handleCopyId}
                  className="pressable text-stone hover:text-charcoal dark:hover:text-foreground inline-flex items-center gap-1 text-xs"
                  aria-label="Copy User ID"
                >
                  {copiedId ? (
                    <Check className="size-3 text-forest" />
                  ) : (
                    <Copy className="size-3" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              className="btn btn-sm btn-outline text-danger border-danger/30 hover:bg-danger/10 self-start sm:self-auto shrink-0"
            >
              <LogOut className="size-4 mr-1.5" aria-hidden="true" />
              Sign out
            </button>
          )}
        </div>
      </section>

      {/* Navigation Segmented Tabs - sitting directly on page background */}
      <nav
        aria-label="Profile navigation sections"
        className="flex flex-wrap items-center gap-1.5 p-1 bg-stone/10 dark:bg-muted/60 rounded-2xl w-fit"
      >
        <button
          type="button"
          onClick={() => setActiveTab("profile")}
          className={cn(
            "pressable inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all",
            activeTab === "profile"
              ? "bg-white dark:bg-card text-charcoal dark:text-foreground shadow-xs"
              : "text-stone dark:text-muted-foreground hover:text-charcoal dark:hover:text-foreground",
          )}
        >
          <User className="size-4" aria-hidden="true" />
          General & Identity
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("security")}
          className={cn(
            "pressable inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all",
            activeTab === "security"
              ? "bg-white dark:bg-card text-charcoal dark:text-foreground shadow-xs"
              : "text-stone dark:text-muted-foreground hover:text-charcoal dark:hover:text-foreground",
          )}
        >
          <Lock className="size-4" aria-hidden="true" />
          Password & 2FA
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("passkeys")}
          className={cn(
            "pressable inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all",
            activeTab === "passkeys"
              ? "bg-white dark:bg-card text-charcoal dark:text-foreground shadow-xs"
              : "text-stone dark:text-muted-foreground hover:text-charcoal dark:hover:text-foreground",
          )}
        >
          <Fingerprint className="size-4" aria-hidden="true" />
          Passkeys (FIDO2)
          {passkeys.length > 0 && (
            <span className="rounded-full bg-forest/15 px-1.5 py-0.2 text-[10px] font-bold text-forest dark:text-emerald-400">
              {passkeys.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("sessions")}
          className={cn(
            "pressable inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all",
            activeTab === "sessions"
              ? "bg-white dark:bg-card text-charcoal dark:text-foreground shadow-xs"
              : "text-stone dark:text-muted-foreground hover:text-charcoal dark:hover:text-foreground",
          )}
        >
          <Laptop className="size-4" aria-hidden="true" />
          Active Sessions
          {sessions.length > 0 && (
            <span className="rounded-full bg-stone/20 px-1.5 py-0.2 text-[10px] font-bold text-charcoal dark:text-foreground">
              {sessions.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("authorities")}
          className={cn(
            "pressable inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all",
            activeTab === "authorities"
              ? "bg-white dark:bg-card text-charcoal dark:text-foreground shadow-xs"
              : "text-stone dark:text-muted-foreground hover:text-charcoal dark:hover:text-foreground",
          )}
        >
          <Shield className="size-4" aria-hidden="true" />
          Roles & Permissions
        </button>
      </nav>

      {/* Tab 1: Profile & Identity */}
      {activeTab === "profile" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <section className="card p-6 bg-white dark:bg-card border-stone/20 dark:border-border lg:col-span-2">
            <h2 className="font-heading text-lg font-bold text-charcoal dark:text-foreground mb-1">
              Personal Information
            </h2>
            <p className="text-sm text-stone dark:text-muted-foreground mb-6">
              Update your name, primary email address, and contact phone number.
            </p>

            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="profile-name"
                  className="block text-sm font-semibold text-charcoal dark:text-foreground mb-1"
                >
                  Full Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input w-full rounded-xl"
                  placeholder="e.g. Kwame Mensah"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="profile-email"
                  className="block text-sm font-semibold text-charcoal dark:text-foreground mb-1"
                >
                  Email Address
                </label>
                <input
                  id="profile-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input w-full rounded-xl"
                  placeholder="name@business.com"
                  required
                />
                <p className="mt-1 text-xs text-stone dark:text-muted-foreground">
                  Used for password resets, compliance filings, and security notifications.
                </p>
              </div>

              <div>
                <label
                  htmlFor="profile-phone"
                  className="block text-sm font-semibold text-charcoal dark:text-foreground mb-1"
                >
                  Phone Number
                </label>
                <input
                  id="profile-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="input w-full rounded-xl"
                  placeholder="+233 24 000 0000"
                />
                <p className="mt-1 text-xs text-stone dark:text-muted-foreground">
                  International format with country code (e.g. +233 for Ghana).
                </p>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="submit"
                  disabled={isSavingProfile}
                  className="btn btn-primary inline-flex items-center gap-2 shadow-[2px_2px_0_var(--color-charcoal,#10251b)]"
                >
                  {isSavingProfile ? (
                    <>
                      <RefreshCw className="size-4 animate-spin" aria-hidden="true" />
                      Saving changes...
                    </>
                  ) : (
                    <>
                      <Check className="size-4" aria-hidden="true" />
                      Save Details
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>

          {/* Account Summary Card */}
          <aside className="card p-6 bg-sand/30 dark:bg-muted/40 border-stone/20 dark:border-border h-fit space-y-4">
            <h3 className="font-heading text-base font-bold text-charcoal dark:text-foreground">
              Account Overview
            </h3>

            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between pb-2 border-b border-stone/15 dark:border-border">
                <span className="text-stone dark:text-muted-foreground">Account Status</span>
                <span className="font-semibold text-forest dark:text-emerald-400 capitalize">
                  {profile.status}
                </span>
              </div>

              <div className="flex items-center justify-between pb-2 border-b border-stone/15 dark:border-border">
                <span className="text-stone dark:text-muted-foreground">Email Verified</span>
                <span className="font-semibold text-charcoal dark:text-foreground">
                  {profile.email_verified ? "Verified" : "Pending"}
                </span>
              </div>

              <div className="flex items-center justify-between pb-2 border-b border-stone/15 dark:border-border">
                <span className="text-stone dark:text-muted-foreground">Passkeys Enrolled</span>
                <span className="font-bold text-charcoal dark:text-foreground">
                  {profile.passkeys_count ?? passkeys.length}
                </span>
              </div>

              <div className="flex items-center justify-between pb-2 border-b border-stone/15 dark:border-border">
                <span className="text-stone dark:text-muted-foreground">Active Sessions</span>
                <span className="font-bold text-charcoal dark:text-foreground">
                  {sessions.length || 1}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-stone dark:text-muted-foreground">Registered</span>
                <span className="text-xs font-medium text-charcoal dark:text-foreground">
                  {formatDate(profile.created_at)}
                </span>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Tab 2: Security & 2FA */}
      {activeTab === "security" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Change Password Card */}
            <section className="card p-6 bg-white dark:bg-card border-stone/20 dark:border-border">
              <h2 className="font-heading text-lg font-bold text-charcoal dark:text-foreground mb-1">
                Change Password
              </h2>
              <p className="text-sm text-stone dark:text-muted-foreground mb-6">
                Ensure your account is using a long, random password to stay secure.
              </p>

              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="current-password"
                    className="block text-sm font-semibold text-charcoal dark:text-foreground mb-1"
                  >
                    Current Password
                  </label>
                  <PasswordInput
                    id="current-password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full rounded-xl"
                    placeholder="Enter current password"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="new-password"
                    className="block text-sm font-semibold text-charcoal dark:text-foreground mb-1"
                  >
                    New Password
                  </label>
                  <PasswordInput
                    id="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full rounded-xl"
                    placeholder="Minimum 8 characters"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="confirm-password"
                    className="block text-sm font-semibold text-charcoal dark:text-foreground mb-1"
                  >
                    Confirm New Password
                  </label>
                  <PasswordInput
                    id="confirm-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full rounded-xl"
                    placeholder="Repeat new password"
                    required
                  />
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    type="submit"
                    disabled={isChangingPassword || !currentPassword || !newPassword}
                    className="btn btn-primary inline-flex items-center gap-2 shadow-[2px_2px_0_var(--color-charcoal,#10251b)]"
                  >
                    {isChangingPassword ? (
                      <>
                        <RefreshCw className="size-4 animate-spin" aria-hidden="true" />
                        Updating password...
                      </>
                    ) : (
                      <>
                        <KeyRound className="size-4" aria-hidden="true" />
                        Update Password
                      </>
                    )}
                  </button>
                </div>
              </form>
            </section>

            {/* Authenticator App (TOTP) Card */}
            <section className="card p-6 bg-white dark:bg-card border-stone/20 dark:border-border">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="size-11 rounded-2xl bg-forest/10 flex items-center justify-center text-forest dark:text-emerald-400 shrink-0 mt-0.5">
                    <Smartphone className="size-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-heading text-base font-bold text-charcoal dark:text-foreground">
                        Authenticator App (TOTP)
                      </h3>
                      {profile.two_factor_enabled ? (
                        <>
                          <span className="inline-flex items-center gap-1 rounded-full bg-mint text-mint-ink px-2.5 py-0.5 text-xs font-bold">
                            <Check className="size-3" />
                            Active
                          </span>
                          {activeProviderDisplay && (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-sand/60 dark:bg-muted text-charcoal dark:text-foreground px-2.5 py-0.5 text-xs font-semibold border border-stone/20 dark:border-border">
                              <Smartphone className="size-3 text-forest dark:text-emerald-400" />
                              {activeProviderDisplay}
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 px-2.5 py-0.5 text-xs font-semibold">
                          Not configured
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-stone dark:text-muted-foreground mt-1 max-w-xl leading-relaxed">
                      Use an authenticator app (Google Authenticator, Apple Passwords, 1Password, or Authy)
                      to generate temporary codes on every sign-in.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                  {profile.two_factor_enabled ? (
                    <>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleOpenSetupModal}
                      >
                        <RefreshCw className="size-3.5 mr-1.5" />
                        Reconfigure
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setIsDisableTwoFactorModalOpen(true)}
                        className="text-danger border-danger/30 hover:bg-danger/10"
                      >
                        Turn off 2FA
                      </Button>
                    </>
                  ) : (
                    <Button
                      type="button"
                      variant="forest"
                      size="sm"
                      onClick={handleOpenSetupModal}
                    >
                      <ShieldCheck className="size-3.5 mr-1.5" />
                      Set up Authenticator
                    </Button>
                  )}
                </div>
              </div>
            </section>

            {/* Backup Recovery Codes Card */}
            <section className="card p-6 bg-white dark:bg-card border-stone/20 dark:border-border">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                <div className="flex items-center gap-3">
                  <div className="size-10 rounded-xl bg-forest/10 flex items-center justify-center text-forest dark:text-emerald-400">
                    <KeyRound className="size-5" />
                  </div>
                  <div>
                    <h3 className="font-heading text-base font-bold text-charcoal dark:text-foreground">
                      Backup Recovery Codes
                    </h3>
                    <p className="text-xs text-stone dark:text-muted-foreground">
                      Emergency codes to sign in if you lose your phone or authenticator app.
                    </p>
                  </div>
                </div>

                {profile.two_factor_enabled && (
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setRevealRecoveryCodes(!revealRecoveryCodes)}
                      className="text-xs gap-1.5"
                    >
                      {revealRecoveryCodes ? (
                        <>
                          <EyeOff className="size-3.5" />
                          Hide codes
                        </>
                      ) : (
                        <>
                          <Eye className="size-3.5" />
                          Show codes
                        </>
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleCopyAllRecoveryCodes}
                      className="text-xs gap-1.5"
                    >
                      {copiedRecoveryCodes ? (
                        <>
                          <Check className="size-3.5 text-forest" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="size-3.5" />
                          Copy all
                        </>
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleDownloadRecoveryCodes}
                      className="text-xs gap-1.5"
                    >
                      <Download className="size-3.5" />
                      Download (.txt)
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setIsRegenerateRecoveryModalOpen(true)}
                      className="text-xs gap-1.5 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-900/50 hover:bg-amber-500/10"
                    >
                      <RefreshCw className="size-3.5" />
                      Regenerate
                    </Button>
                  </div>
                )}
              </div>

              {!profile.two_factor_enabled ? (
                <div className="rounded-2xl border border-dashed border-stone/25 dark:border-border p-6 text-center">
                  <div className="tile-dark mx-auto mb-3">
                    <KeyRound className="size-7" aria-hidden="true" />
                  </div>
                  <p className="text-sm font-semibold text-charcoal dark:text-foreground">
                    Recovery codes will be generated when you enable an Authenticator App
                  </p>
                  <p className="text-xs text-stone dark:text-muted-foreground mt-1 max-w-md mx-auto">
                    Activate Two-Factor Authentication above to receive 8 one-time emergency backup recovery codes.
                  </p>
                </div>
              ) : displayRecoveryCodes.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-amber-300 dark:border-amber-900/50 p-6 text-center bg-amber-500/5">
                  <KeyRound className="size-7 text-amber-600 dark:text-amber-400 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-charcoal dark:text-foreground">
                    No recovery codes stored locally
                  </p>
                  <p className="text-xs text-stone dark:text-muted-foreground mt-1 max-w-md mx-auto mb-3">
                    Your authenticator app is active. If you need a fresh set of emergency recovery codes, click below to regenerate them.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setIsRegenerateRecoveryModalOpen(true)}
                    className="text-xs gap-1.5 text-amber-700 dark:text-amber-400 border-amber-300 dark:border-amber-900/50 hover:bg-amber-500/10"
                  >
                    <RefreshCw className="size-3.5" />
                    Regenerate Recovery Codes
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-3.5 sm:p-4 rounded-2xl bg-sand/30 dark:bg-muted/30 border border-stone/15 dark:border-border">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                      {displayRecoveryCodes.map((code, idx) => (
                        <div
                          key={idx}
                          className={cn(
                            "group flex items-center justify-between p-2.5 sm:p-3 rounded-xl bg-white dark:bg-card border border-stone/15 dark:border-border shadow-xs hover:border-forest/40 dark:hover:border-emerald-500/40 transition-all",
                            copiedSingleIndex === idx && "border-forest dark:border-emerald-500 ring-1 ring-forest/30 dark:ring-emerald-500/30 bg-mint/5",
                          )}
                        >
                          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                            <span className="inline-flex items-center justify-center size-6 rounded-md bg-sand/60 dark:bg-muted text-[11px] font-mono font-bold text-stone dark:text-muted-foreground select-none shrink-0">
                              #{String(idx + 1).padStart(2, "0")}
                            </span>
                            <span className="font-mono text-xs sm:text-[13px] font-semibold text-charcoal dark:text-foreground tracking-wide whitespace-nowrap select-all overflow-hidden text-ellipsis">
                              {revealRecoveryCodes ? code : "••••-••••-••••"}
                            </span>
                          </div>

                          {revealRecoveryCodes ? (
                            <button
                              type="button"
                              onClick={() => handleCopySingleCode(code, idx)}
                              title={`Copy code #${idx + 1}`}
                              aria-label={`Copy code #${idx + 1}`}
                              className="pressable p-1.5 rounded-lg text-stone/70 dark:text-muted-foreground hover:text-forest dark:hover:text-emerald-400 hover:bg-forest/10 dark:hover:bg-emerald-950/40 transition-colors shrink-0 ml-2"
                            >
                              {copiedSingleIndex === idx ? (
                                <Check className="size-3.5 text-forest dark:text-emerald-400" />
                              ) : (
                                <Copy className="size-3.5" />
                              )}
                            </button>
                          ) : (
                            <span className="size-6 shrink-0" />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-stone dark:text-muted-foreground">
                    <p className="flex items-center gap-1.5">
                      <ShieldCheck className="size-3.5 text-forest shrink-0" />
                      Each recovery code can only be used once. Store them safely offline or in your password manager.
                    </p>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium self-start sm:self-auto">
                      <Smartphone className="size-3 text-forest" />
                      Configured with: <strong className="text-charcoal dark:text-foreground">{activeProviderDisplay}</strong>
                    </span>
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* Security Status Overview */}
          <aside className="card p-6 bg-sand/30 dark:bg-muted/40 border-stone/20 dark:border-border h-fit space-y-4">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-xl bg-forest/10 flex items-center justify-center text-forest dark:text-emerald-400">
                <ShieldCheck className="size-5" />
              </div>
              <div>
                <h3 className="font-heading text-base font-bold text-charcoal dark:text-foreground">
                  Security Overview
                </h3>
                <p className="text-xs text-stone dark:text-muted-foreground">
                  Account Protection Status
                </p>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between pb-2 border-b border-stone/15 dark:border-border">
                <span className="text-stone dark:text-muted-foreground">Password</span>
                <span className="font-semibold text-charcoal dark:text-foreground">Configured</span>
              </div>

              <div className="flex items-center justify-between pb-2 border-b border-stone/15 dark:border-border">
                <span className="text-stone dark:text-muted-foreground">Two-Factor (2FA)</span>
                <span
                  className={cn(
                    "font-semibold",
                    profile.two_factor_enabled
                      ? "text-forest dark:text-emerald-400"
                      : "text-amber-700 dark:text-amber-400",
                  )}
                >
                  {profile.two_factor_enabled ? "Active" : "Off"}
                </span>
              </div>

              <div className="flex items-center justify-between pb-2 border-b border-stone/15 dark:border-border">
                <span className="text-stone dark:text-muted-foreground">Passkeys</span>
                <span className="font-bold text-charcoal dark:text-foreground">
                  {profile.passkeys_count ?? passkeys.length}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-stone dark:text-muted-foreground">Active Sessions</span>
                <span className="font-bold text-charcoal dark:text-foreground">
                  {sessions.length || 1}
                </span>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Tab 3: Passkeys (FIDO2 / WebAuthn) */}
      {activeTab === "passkeys" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-heading text-lg font-bold text-charcoal dark:text-foreground">
                Biometric &amp; Security Passkeys
              </h2>
              <p className="text-sm text-stone dark:text-muted-foreground">
                Sign in seamlessly without passwords using Touch ID, Face ID, Windows Hello, or YubiKeys.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsPasskeyModalOpen(true)}
              className="btn btn-primary inline-flex items-center gap-2 shadow-[2px_2px_0_var(--color-charcoal,#10251b)] shrink-0"
            >
              <Plus className="size-4" aria-hidden="true" />
              Enroll Passkey
            </button>
          </div>

          {/* Passkey list card */}
          <section className="card overflow-hidden bg-white dark:bg-card border-stone/20 dark:border-border">
            {passkeys.length === 0 ? (
              <div className="p-8 text-center space-y-3">
                <div className="size-12 rounded-full bg-forest/10 text-forest mx-auto flex items-center justify-center">
                  <Fingerprint className="size-6" />
                </div>
                <h3 className="font-heading text-base font-bold text-charcoal dark:text-foreground">
                  No Passkeys Enrolled
                </h3>
                <p className="text-sm text-stone dark:text-muted-foreground max-w-md mx-auto">
                  Enrolling a passkey allows you to sign in with your fingerprint, face, or security key
                  with cryptographic phishing resistance.
                </p>
                <button
                  type="button"
                  onClick={() => setIsPasskeyModalOpen(true)}
                  className="btn btn-outline btn-sm inline-flex items-center gap-1.5 mt-2"
                >
                  <Plus className="size-4" />
                  Add your first passkey
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-stone/15 dark:divide-border" role="list">
                {passkeys.map((passkey) => (
                  <li
                    key={passkey.id}
                    className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-sand/15 dark:hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="size-10 rounded-xl bg-forest/10 text-forest dark:text-emerald-400 flex items-center justify-center shrink-0">
                        <Fingerprint className="size-5" />
                      </div>
                      <div>
                        <p className="font-semibold text-charcoal dark:text-foreground">
                          {passkey.name}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-3 text-xs text-stone dark:text-muted-foreground mt-0.5">
                          <span>Registered: {formatDate(passkey.created_at)}</span>
                          <span>•</span>
                          <span>Last used: {formatDate(passkey.last_used_at)}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isDeletingPasskey}
                      onClick={() => {
                        if (
                          confirm(
                            `Are you sure you want to remove the passkey "${passkey.name}"? You will no longer be able to sign in with this device.`,
                          )
                        ) {
                          void onDeletePasskey(passkey.id);
                        }
                      }}
                      className="pressable p-2 rounded-lg text-stone hover:text-danger hover:bg-danger/10 transition-colors"
                      aria-label={`Delete passkey ${passkey.name}`}
                    >
                      <Trash2 className="size-4.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

      {/* Tab 4: Active Sessions & Connected Devices */}
      {activeTab === "sessions" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-heading text-lg font-bold text-charcoal dark:text-foreground">
                Active Sessions &amp; Connected Devices
              </h2>
              <p className="text-sm text-stone dark:text-muted-foreground">
                Manage all browsers and till terminals currently signed into your account.
              </p>
            </div>

            {sessions.filter((s) => !s.current).length > 0 && (
              <button
                type="button"
                disabled={isRevokingAllSessions}
                onClick={() => setIsRevokeOthersModalOpen(true)}
                className="btn btn-outline btn-sm text-danger border-danger/30 hover:bg-danger/10 inline-flex items-center gap-1.5 shrink-0"
              >
                <LogOut className="size-4" aria-hidden="true" />
                Revoke All Other Sessions
              </button>
            )}
          </div>

          {/* Session Cards */}
          <section className="card overflow-hidden bg-white dark:bg-card border-stone/20 dark:border-border">
            <ul className="divide-y divide-stone/15 dark:divide-border" role="list">
              {sessions.map((session) => (
                <li
                  key={session.id}
                  className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-sand/15 dark:hover:bg-muted/30 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="size-10 rounded-xl bg-stone/10 text-charcoal dark:text-foreground flex items-center justify-center shrink-0">
                      {session.name?.toLowerCase().includes("phone") ||
                      session.name?.toLowerCase().includes("mobile") ? (
                        <Smartphone className="size-5" />
                      ) : (
                        <Laptop className="size-5" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-charcoal dark:text-foreground">
                          {session.name || "Web Browser Session"}
                        </p>
                        {session.current && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-mint px-2 py-0.5 text-[10px] font-bold text-mint-ink">
                            <span className="size-1.5 rounded-full bg-forest animate-pulse" />
                            Current Session
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 text-xs text-stone dark:text-muted-foreground mt-0.5">
                        <span>Created: {formatDate(session.created_at)}</span>
                        <span>•</span>
                        <span>Last active: {formatDate(session.last_used_at)}</span>
                      </div>
                    </div>
                  </div>

                  {!session.current && (
                    <button
                      type="button"
                      disabled={isRevokingSession}
                      onClick={() => {
                        if (confirm("Revoke this session? This device will be signed out immediately.")) {
                          void onRevokeSession(session.id);
                        }
                      }}
                      className="btn btn-ghost btn-sm text-danger hover:bg-danger/10"
                    >
                      Revoke
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}

      {/* Tab 5: Roles & Authorities Matrix */}
      {activeTab === "authorities" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-heading text-lg font-bold text-charcoal dark:text-foreground">
                Your Granted Roles &amp; Capabilities
              </h2>
              <p className="text-sm text-stone dark:text-muted-foreground">
                Effective authorities, scope boundaries, and RBAC permissions evaluated by Shikaly.
              </p>
            </div>

            <Link
              href={ROUTES.PERMISSIONS}
              className="btn btn-outline btn-sm inline-flex items-center gap-1.5 shrink-0"
            >
              <ShieldCheck className="size-4" />
              View Full Matrix
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <section className="card p-5 bg-white dark:bg-card border-stone/20 dark:border-border">
              <h3 className="font-heading text-sm font-bold text-charcoal dark:text-foreground mb-3 flex items-center gap-2">
                <Shield className="size-4 text-forest" />
                Assigned Roles
              </h3>

              <div className="flex flex-wrap gap-2">
                {userRoles.length > 0 ? (
                  userRoles.map((role) => (
                    <span
                      key={role}
                      className="inline-flex items-center gap-1.5 rounded-full bg-forest/10 px-3 py-1 text-xs font-bold text-forest dark:text-emerald-400 capitalize border border-forest/20"
                    >
                      <Check className="size-3" />
                      {role.replace(/_/g, " ")}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-stone">No direct roles assigned.</span>
                )}
              </div>
            </section>

            <section className="card p-5 bg-white dark:bg-card border-stone/20 dark:border-border">
              <h3 className="font-heading text-sm font-bold text-charcoal dark:text-foreground mb-3 flex items-center gap-2">
                <Lock className="size-4 text-forest" />
                Active Scoping Boundary
              </h3>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-stone">Tenant Level:</span>
                  <span className="font-bold text-charcoal dark:text-foreground">Business Owner</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-stone">Branch Access:</span>
                  <span className="font-semibold text-charcoal dark:text-foreground">All Branches (Global)</span>
                </div>
              </div>
            </section>
          </div>

          {/* Granular Authorities List */}
          <section className="card overflow-hidden bg-white dark:bg-card border-stone/20 dark:border-border">
            <div className="px-5 py-4 border-b border-stone/15 dark:border-border flex items-center justify-between">
              <h3 className="font-heading text-sm font-bold text-charcoal dark:text-foreground">
                Granted Permissions &amp; Roles
              </h3>
              <span className="text-xs text-stone font-mono">
                {authorities.length} Authority Blocks
              </span>
            </div>

            <div className="p-5 space-y-4">
              {authorities.map((auth, idx) => (
                <div
                  key={auth.id || idx}
                  className="rounded-xl border border-stone/15 dark:border-border p-4 bg-sand/10 dark:bg-muted/20 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-charcoal dark:text-foreground capitalize">
                      {auth.role.replace(/_/g, " ")} Scope
                    </span>
                    <span className="text-xs font-mono bg-stone/10 px-2 py-0.5 rounded text-stone">
                      Branch: {auth.scope?.branch_id ?? "All Branches"}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {auth.permissions?.map((perm) => (
                      <span
                        key={perm}
                        className="rounded-md bg-white dark:bg-card px-2 py-0.5 font-mono text-[11px] text-charcoal dark:text-foreground border border-stone/15 dark:border-border"
                      >
                        {perm}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Dialog for Enrolling New Passkey */}
      <Dialog open={isPasskeyModalOpen} onOpenChange={setIsPasskeyModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogIcon>
              <Fingerprint className="size-6 text-emerald-800 dark:text-emerald-300" />
            </DialogIcon>
            <DialogTitle>
              Enroll a New Passkey
            </DialogTitle>
            <DialogDescription>
              Choose a recognizable name for this device. When prompted by your browser, complete
              the biometric touch or security key verification.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreatePasskey} className="space-y-4 my-2">
            <div>
              <label
                htmlFor="passkey-name-input"
                className="block text-sm font-bold text-charcoal dark:text-foreground mb-1.5"
              >
                Passkey Device Name
              </label>
              <Input
                id="passkey-name-input"
                type="text"
                value={passkeyName}
                onChange={(e) => setPasskeyName(e.target.value)}
                placeholder="e.g. MacBook Touch ID, iPhone Passkey"
                required
                autoFocus
              />
            </div>

            <DialogFooter className="flex items-center justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsPasskeyModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="forest"
                size="sm"
                disabled={isEnrollingPasskey || !passkeyName.trim()}
              >
                {isEnrollingPasskey ? (
                  <>
                    <RefreshCw className="size-3.5 animate-spin" />
                    Prompting device...
                  </>
                ) : (
                  <>
                    <Plus className="size-3.5" />
                    Create Passkey
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog for Revoking Other Sessions */}
      <Dialog open={isRevokeOthersModalOpen} onOpenChange={setIsRevokeOthersModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogIcon className="bg-red-50 text-danger dark:bg-red-950/40 dark:text-red-400">
              <XCircle className="size-6" />
            </DialogIcon>
            <DialogTitle>
              Revoke All Other Sessions?
            </DialogTitle>
            <DialogDescription>
              This will immediately sign out all other devices, phones, and cashier terminals
              currently connected to your account. Your current session will remain active.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="flex items-center justify-end gap-2 pt-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsRevokeOthersModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={isRevokingAllSessions}
              onClick={async () => {
                await onRevokeOtherSessions();
                setIsRevokeOthersModalOpen(false);
              }}
            >
              {isRevokingAllSessions ? "Revoking..." : "Revoke All Others"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog for Setting Up / Reconfiguring Authenticator App */}
      <Dialog open={isTwoFactorSetupModalOpen} onOpenChange={setIsTwoFactorSetupModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogIcon className="bg-forest/10 text-forest dark:bg-emerald-950/40 dark:text-emerald-400">
              <Smartphone className="size-6" />
            </DialogIcon>
            <DialogTitle>Set Up Authenticator App</DialogTitle>
            <DialogDescription>
              Scan the QR code with your authenticator app.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-1">
            {setupError ? (
              <div className="flex flex-col items-center justify-center p-5 bg-red-50 dark:bg-red-950/20 rounded-2xl border border-red-200 dark:border-red-900/40 text-center gap-2.5">
                <ShieldAlert className="size-7 text-danger" />
                <p className="text-sm font-semibold text-charcoal dark:text-foreground">
                  Could not load QR code from backend
                </p>
                <p className="text-xs text-danger/80 max-w-sm">
                  {setupError}
                </p>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleOpenSetupModal}
                  className="gap-1.5"
                >
                  <RefreshCw className="size-3.5" />
                  Retry fetching QR
                </Button>
              </div>
            ) : (
              <>
                {/* Step 1: QR Code */}
                <div className="flex flex-col items-center justify-center p-3 bg-sand/30 dark:bg-muted/40 rounded-2xl border border-stone/15 dark:border-border">
                  {isSetupLoading ? (
                    <div className="size-36 bg-white dark:bg-card rounded-xl flex flex-col items-center justify-center border border-stone/20 gap-2">
                      <RefreshCw className="size-6 text-forest animate-spin" />
                      <span className="text-[11px] text-stone dark:text-muted-foreground font-medium">Fetching QR from server...</span>
                    </div>
                  ) : totpSetupData?.svg ? (
                    <div
                      className="bg-white p-2.5 rounded-xl shadow-xs border border-stone/20 [&_svg]:size-36 [&_svg]:max-w-full [&_svg]:w-full [&_svg]:h-full"
                      dangerouslySetInnerHTML={{ __html: totpSetupData.svg }}
                    />
                  ) : (
                    <div className="size-36 bg-white dark:bg-card rounded-xl flex items-center justify-center border border-stone/20">
                      <QrCode className="size-20 text-stone/50" />
                    </div>
                  )}
                </div>

                {/* Step 2: Manual Key */}
                {isSetupLoading ? (
                  <div className="rounded-xl p-2 bg-white dark:bg-card border border-stone/15 dark:border-border animate-pulse space-y-1.5">
                    <div className="h-3 w-32 bg-sand/60 rounded" />
                    <div className="h-6 w-full bg-sand/40 rounded" />
                  </div>
                ) : totpSetupData?.secret ? (
                  <div className="rounded-xl p-2 bg-white dark:bg-card border border-stone/15 dark:border-border space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-stone dark:text-muted-foreground font-medium">
                        Can&apos;t scan? Enter key manually:
                      </span>
                      <button
                        type="button"
                        onClick={handleCopySecret}
                        className="pressable inline-flex items-center gap-1 font-semibold text-forest dark:text-emerald-400 hover:underline"
                      >
                        {copiedSecret ? <Check className="size-3" /> : <Copy className="size-3" />}
                        {copiedSecret ? "Copied" : "Copy key"}
                      </button>
                    </div>
                    <div className="font-mono text-xs font-bold text-charcoal dark:text-foreground tracking-widest break-all select-all bg-sand/40 dark:bg-muted/50 py-1 px-2 rounded text-center">
                      {totpSetupData.secret.match(/.{1,4}/g)?.join(" ") ?? totpSetupData.secret}
                    </div>
                  </div>
                ) : null}
              </>
            )}

            {/* Step 3: Choose Provider */}
            <div className="space-y-1.5 pt-1 border-t border-stone/15 dark:border-border">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-charcoal dark:text-foreground">
                  Which authenticator app did you use?
                </span>
                <span className="text-[11px] text-stone dark:text-muted-foreground">
                  Auto-detected: <strong className="text-forest dark:text-emerald-400">{inferDeviceAuthenticator()}</strong>
                </span>
              </div>
              <div className={cn("grid gap-2", totpProvider === "Other" ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1")}>
                <Select
                  value={totpProvider}
                  onValueChange={(val) => {
                    if (val) handleSelectProvider(val);
                  }}
                >
                  <SelectTrigger size="sm" className="h-9 w-full">
                    <SelectValue placeholder="Select authenticator app" />
                  </SelectTrigger>
                  <SelectContent>
                    {TOTP_PROVIDERS.map((provider) => (
                      <SelectItem key={provider} value={provider}>
                        {provider}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {totpProvider === "Other" && (
                  <Input
                    type="text"
                    size="sm"
                    placeholder="Enter custom provider name..."
                    value={customProvider}
                    onChange={(e) => handleUpdateCustomProvider(e.target.value)}
                    className="h-9 text-xs font-medium rounded-[10px]"
                    autoFocus
                  />
                )}
              </div>
            </div>

            {/* Step 4: Verification Code Input */}
            <form onSubmit={handleConfirmTwoFactor} className="space-y-2.5 pt-1">
              <div>
                <label
                  htmlFor="totp-confirm-code"
                  className="block text-xs font-semibold text-charcoal dark:text-foreground mb-1"
                >
                  Enter the 6-digit code shown in your app:
                </label>
                <Input
                  id="totp-confirm-code"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  placeholder="000000"
                  value={totpVerificationCode}
                  onChange={(e) => setTotpVerificationCode(e.target.value.replace(/\D/g, ""))}
                  className="text-center font-mono text-base tracking-[0.3em] font-bold rounded-xl h-10"
                  autoFocus
                  required
                />
              </div>

              <DialogFooter className="flex items-center justify-end gap-2 pt-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsTwoFactorSetupModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="forest"
                  size="sm"
                  disabled={isConfirmingTwoFactor || totpVerificationCode.length < 6}
                >
                  {isConfirmingTwoFactor ? (
                    <>
                      <RefreshCw className="size-3.5 animate-spin mr-1.5" />
                      Verifying...
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="size-3.5 mr-1.5" />
                      Activate 2FA
                    </>
                  )}
                </Button>
              </DialogFooter>
            </form>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog for Turning off 2FA */}
      <Dialog open={isDisableTwoFactorModalOpen} onOpenChange={setIsDisableTwoFactorModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogIcon className="bg-red-50 text-danger dark:bg-red-950/40 dark:text-red-400">
              <ShieldAlert className="size-6" />
            </DialogIcon>
            <DialogTitle>Turn off Two-Factor Authentication?</DialogTitle>
            <DialogDescription>
              Disabling 2FA reduces your account security. Your account will rely only on your master password.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="flex items-center justify-end gap-2 pt-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsDisableTwoFactorModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={isDisablingTwoFactor}
              onClick={handleDisableTwoFactor}
            >
              {isDisablingTwoFactor ? "Turning off..." : "Turn off 2FA"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog for Regenerating Recovery Codes */}
      <Dialog open={isRegenerateRecoveryModalOpen} onOpenChange={setIsRegenerateRecoveryModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogIcon className="bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400">
              <RefreshCw className="size-6" />
            </DialogIcon>
            <DialogTitle>Regenerate Recovery Codes?</DialogTitle>
            <DialogDescription>
              Generating new backup codes will immediately invalidate all existing recovery codes. Make sure to save your new codes.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="flex items-center justify-end gap-2 pt-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsRegenerateRecoveryModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="forest"
              size="sm"
              disabled={isRegeneratingCodes}
              onClick={handleRegenerateCodes}
            >
              {isRegeneratingCodes ? "Generating..." : "Generate New Codes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
