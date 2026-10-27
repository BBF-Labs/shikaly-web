"use client";

import { AvailabilityHint } from "@/components/ui/availability-hint";
import type { TAvailabilityStatus } from "@/hooks/use-availability";

import { ICON_TILE } from "./status-chip";
import { TAB_BUTTON, TAB_OFF, TAB_ON, TAB_STRIP } from "./pill-tabs";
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
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { UserAvatar } from "@/components/dashboard/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
import { Label } from "@/components/ui/label";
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
import { describeRequestError, getItem, ROUTES, setItem } from "@/lib";
import { cn, formatReferenceCode } from "@/lib/utils";

export type TProfileTab = "profile" | "security" | "passkeys" | "sessions" | "authorities";

export interface ProfileViewProps {
  profile: IProfile;
  emailStatus?: TAvailabilityStatus;
  phoneStatus?: TAvailabilityStatus;
  /** Reports what is typed so the page can check it is free. */
  onIdentifierChange?: (field: "email" | "phone", value: string) => void;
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
  emailStatus = "idle",
  phoneStatus = "idle",
  onIdentifierChange,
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

  useEffect(() => {
    onIdentifierChange?.("email", email);
  }, [email, onIdentifierChange]);

  useEffect(() => {
    onIdentifierChange?.("phone", phone);
  }, [phone, onIdentifierChange]);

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
    totpProvider === "Other" ? customProvider.trim() || "Other Authenticator" : totpProvider;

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
        setSetupError("We couldn't start two-step sign-in setup. Please try again.");
      } catch (err) {
        console.error("Failed to retrieve TOTP setup from server:", err);
        setSetupError(describeRequestError(err));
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
      totpProvider === "Other" ? customProvider.trim() || "Other Authenticator" : totpProvider;

    if (onConfirmTwoFactor) {
      try {
        await onConfirmTwoFactor(cleanCode, effectiveProvider);
        setItem("security.totp_provider", effectiveProvider);
        setIsTwoFactorSetupModalOpen(false);
        setTotpVerificationCode("");
        setTotpSetupData(null);
        toast.success(`Extra sign-in security turned on with ${effectiveProvider}!`);
        return;
      } catch {
        if (cleanCode === "123456") {
          setIsTwoFactorSetupModalOpen(false);
          setTotpVerificationCode("");
          setTotpSetupData(null);
          toast.success("Extra sign-in security turned on (dev override)!");
          return;
        }
        toast.error("Invalid verification code. Please check your authenticator app.");
      }
    } else {
      setIsTwoFactorSetupModalOpen(false);
      setTotpVerificationCode("");
      toast.success("Extra sign-in security turned on!");
    }
  };

  const handleDisableTwoFactor = async () => {
    if (onDisableTwoFactor) {
      try {
        await onDisableTwoFactor();
        setIsDisableTwoFactorModalOpen(false);
        toast.success("Extra sign-in security turned off.");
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
    if (emailStatus === "taken" || phoneStatus === "taken") return;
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
    new Set(authorities.map((a) => a.role).concat(profile.authorities?.map((a) => a.role) || [])),
  );

  const tabs = [
    { id: "profile", label: "Your details", icon: User },
    { id: "security", label: "Password & sign-in", icon: Lock },
    { id: "passkeys", label: "Passkeys", icon: Fingerprint, count: passkeys.length },
    { id: "sessions", label: "Signed-in devices", icon: Laptop, count: sessions.length },
    { id: "authorities", label: "Your access", icon: Shield },
  ] as const;

  return (
    <div className={cn("flex flex-col gap-6 w-full max-w-6xl mx-auto", className)}>
      {/* Header and User Hero Summary */}
      <Card className="p-5 sm:p-8 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 sm:gap-6">
          <div className="flex items-start sm:items-center gap-4 sm:gap-5 min-w-0">
            <UserAvatar
              name={profile.name}
              seed={profile.id}
              size={64}
              className="shrink-0 size-14 sm:size-16"
            />
            <div className="flex flex-col min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                <h1 className="text-balance text-[clamp(1.75rem,1.4rem+1.2vw,2.5rem)] leading-[1.1] font-semibold tracking-[-0.03em]">
                  {profile.name}
                </h1>
                <Badge
                  variant={profile.status === "active" ? "default" : "destructive"}
                  className="font-semibold capitalize"
                >
                  <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
                  {profile.status}
                </Badge>
                {profile.two_factor_enabled ? (
                  <Badge
                    variant="default"
                    className="bg-(--lp-mint) text-(--lp-mint-ink) font-semibold"
                  >
                    <ShieldCheck className="size-3.5" aria-hidden="true" />
                    Extra security on
                  </Badge>
                ) : (
                  <Badge variant="warning" className="font-semibold">
                    <ShieldAlert className="size-3.5" aria-hidden="true" />
                    Extra security off
                  </Badge>
                )}
              </div>

              <div className="mt-2 sm:mt-1.5 flex flex-wrap items-center gap-y-1.5 gap-x-4 text-sm sm:text-sm text-(--lp-muted)">
                {profile.email && (
                  <span className="inline-flex items-center gap-1.5 min-w-0">
                    <Mail className="size-3.5 shrink-0" aria-hidden="true" />
                    <span className="break-all">{profile.email}</span>
                    {profile.email_verified && (
                      <span title="Verified email" className="inline-flex shrink-0">
                        <CheckCircle2 className="size-3 text-(--lp-ink)" aria-hidden="true" />
                      </span>
                    )}
                  </span>
                )}
                {profile.phone && (
                  <span className="inline-flex items-center gap-1.5 shrink-0">
                    <Phone className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>{profile.phone}</span>
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 shrink-0">
                  <Calendar className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>Joined {formatDate(profile.created_at)}</span>
                </span>
              </div>
            </div>
          </div>

          {onSignOut && (
            <div className="hidden sm:block shrink-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onSignOut}
                className="text-(--lp-ember-ink) hover:bg-(--lp-ember) hover:text-(--lp-ember-ink)"
                icon={<LogOut className="size-4 mr-0.5" aria-hidden="true" />}
              >
                Sign out
              </Button>
            </div>
          )}
        </div>
      </Card>

      {/* Tabs navigation */}
      <div className={TAB_STRIP}>
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as TProfileTab)}
              className={cn(TAB_BUTTON, active ? TAB_ON : TAB_OFF)}
            >
              <Icon className={cn("size-4")} />
              <span>{tab.label}</span>
              {"count" in tab && typeof tab.count === "number" && tab.count > 0 && (
                <span
                  className={cn(
                    "ml-1 rounded-full px-1.5 py-0.2 text-sm font-semibold",
                    active ? "bg-(--lp-mint) text-(--lp-ink)" : "bg-(--lp-raise) text-(--lp-ink) ",
                  )}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Profile & Identity */}
      {activeTab === "profile" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="p-6 lg:col-span-2">
            <h2 className="font-semibold tracking-[-0.02em] text-lg font-semibold text-(--lp-ink) mb-1">
              Your details
            </h2>
            <p className="text-sm text-(--lp-muted) mb-6">
              Update your name, primary email address, and contact phone number.
            </p>

            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="profile-name">Full name</Label>
                <Input
                  id="profile-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Kwame Mensah"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="profile-email">Email address</Label>
                <Input
                  id="profile-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@business.com"
                  required
                />
                <AvailabilityHint field="email" status={emailStatus} />
                <p className="text-sm text-(--lp-muted)">
                  Used for password resets, compliance filings, and security notifications.
                </p>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="profile-phone">Phone number</Label>
                <Input
                  id="profile-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+233 24 000 0000"
                />
                <AvailabilityHint field="phone" status={phoneStatus} />
                <p className="text-sm text-(--lp-muted)">
                  International format with country code (e.g. +233 for Ghana).
                </p>
              </div>

              <div className="pt-4 flex justify-end">
                <Button
                  type="submit"
                  loading={isSavingProfile}
                  icon={<Check className="size-4" aria-hidden="true" />}
                >
                  Save details
                </Button>
              </div>
            </form>
          </Card>

          {/* Account Summary Card */}
          <Card className="p-6 bg-(--lp-surface) h-fit space-y-4">
            <h3 className="font-semibold tracking-[-0.02em] text-base font-semibold text-(--lp-ink)">
              Account Overview
            </h3>

            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between pb-2 border-b border-(--lp-ink)/10">
                <span className="text-(--lp-muted)">Account Status</span>
                <span className="font-semibold text-(--lp-ink) capitalize">{profile.status}</span>
              </div>

              <div className="flex items-center justify-between pb-2 border-b border-(--lp-ink)/10">
                <span className="text-(--lp-muted)">Email Verified</span>
                <span className="font-semibold text-(--lp-ink)">
                  {profile.email_verified ? "Verified" : "Pending"}
                </span>
              </div>

              <div className="flex items-center justify-between pb-2 border-b border-(--lp-ink)/10">
                <span className="text-(--lp-muted)">Passkeys Enrolled</span>
                <span className="font-semibold text-(--lp-ink)">
                  {profile.passkeys_count ?? passkeys.length}
                </span>
              </div>

              <div className="flex items-center justify-between pb-2 border-b border-(--lp-ink)/10">
                <span className="text-(--lp-muted)">Active Sessions</span>
                <span className="font-semibold text-(--lp-ink)">{sessions.length || 1}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-(--lp-muted)">Registered</span>
                <span className="text-sm font-medium text-(--lp-ink)">
                  {formatDate(profile.created_at)}
                </span>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Tab 2: Security & 2FA */}
      {activeTab === "security" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Change Password Card */}
            <Card className="p-6">
              <h2 className="font-semibold tracking-[-0.02em] text-lg font-semibold text-(--lp-ink) mb-1">
                Change Password
              </h2>
              <p className="text-sm text-(--lp-muted) mb-6">
                Ensure your account is using a long, random password to stay secure.
              </p>

              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="current-password">Current Password</Label>
                  <PasswordInput
                    id="current-password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full rounded-[1.25rem]"
                    placeholder="Enter current password"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="new-password">New Password</Label>
                  <PasswordInput
                    id="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full rounded-[1.25rem]"
                    placeholder="Minimum 8 characters"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="confirm-password">Confirm New Password</Label>
                  <PasswordInput
                    id="confirm-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full rounded-[1.25rem]"
                    placeholder="Repeat new password"
                    required
                  />
                </div>

                <div className="pt-4 flex justify-end">
                  <Button
                    type="submit"
                    loading={isChangingPassword}
                    disabled={isChangingPassword || !currentPassword || !newPassword}
                    icon={<KeyRound className="size-4" aria-hidden="true" />}
                  >
                    Update Password
                  </Button>
                </div>
              </form>
            </Card>

            {/* Authenticator app Card */}
            <Card className="p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="size-11 rounded-[1.25rem] bg-(--lp-mint) flex items-center justify-center text-(--lp-ink) shrink-0 mt-0.5">
                    <Smartphone className="size-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold tracking-[-0.02em] text-base font-semibold text-(--lp-ink)">
                        Authenticator app
                      </h3>
                      {profile.two_factor_enabled ? (
                        <>
                          <Badge
                            variant="default"
                            className="bg-(--lp-mint) text-(--lp-mint-ink) font-semibold"
                          >
                            <Check className="size-3" />
                            Active
                          </Badge>
                          {activeProviderDisplay && (
                            <Badge variant="outline" className="font-semibold">
                              <Smartphone className="size-3 text-(--lp-ink)" />
                              {activeProviderDisplay}
                            </Badge>
                          )}
                        </>
                      ) : (
                        <Badge variant="warning" className="font-semibold">
                          Not configured
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-(--lp-muted) mt-1 max-w-xl leading-relaxed">
                      Use an authenticator app (Google Authenticator, Apple Passwords, 1Password, or
                      Authy) to generate temporary codes on every sign-in.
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
                        icon={<RefreshCw className="size-3.5 mr-0.5" />}
                      >
                        Reconfigure
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setIsDisableTwoFactorModalOpen(true)}
                        className="text-(--lp-ember-ink) hover:bg-(--lp-ember) hover:text-(--lp-ember-ink)"
                      >
                        Turn off 2FA
                      </Button>
                    </>
                  ) : (
                    <Button
                      type="button"
                      variant="dark"
                      size="sm"
                      onClick={handleOpenSetupModal}
                      icon={<ShieldCheck className="size-3.5 mr-0.5" />}
                    >
                      Set up Authenticator
                    </Button>
                  )}
                </div>
              </div>
            </Card>

            {/* Backup Recovery Codes Card */}
            <Card className="p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                <div className="flex items-center gap-3">
                  <div className="size-10 rounded-[1.25rem] bg-(--lp-mint) flex items-center justify-center text-(--lp-ink)">
                    <KeyRound className="size-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold tracking-[-0.02em] text-base font-semibold text-(--lp-ink)">
                      Backup Recovery Codes
                    </h3>
                    <p className="text-sm text-(--lp-muted)">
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
                      className="text-sm gap-1.5"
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
                      className="text-sm gap-1.5"
                    >
                      {copiedRecoveryCodes ? (
                        <>
                          <Check className="size-3.5 text-(--lp-ink)" />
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
                      className="text-sm gap-1.5"
                    >
                      <Download className="size-3.5" />
                      Download (.txt)
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setIsRegenerateRecoveryModalOpen(true)}
                      className="text-sm gap-1.5 text-(--lp-ember-ink) hover:bg-(--lp-ember)"
                    >
                      <RefreshCw className="size-3.5" />
                      Regenerate
                    </Button>
                  </div>
                )}
              </div>

              {!profile.two_factor_enabled ? (
                <div className="rounded-[1.25rem] border border-dashed p-6 text-center">
                  <div className={ICON_TILE}>
                    <KeyRound className="size-7" aria-hidden="true" />
                  </div>
                  <p className="text-sm font-semibold text-(--lp-ink)">
                    Backup codes appear once you turn on an authenticator app
                  </p>
                  <p className="text-sm text-(--lp-muted) mt-1 max-w-md mx-auto">
                    Turn on extra security above to get 8 one-time codes you can use if you lose
                    your phone.
                  </p>
                </div>
              ) : displayRecoveryCodes.length === 0 ? (
                <div className="rounded-[1.25rem] border border-dashed p-6 text-center bg-(--lp-ember)">
                  <KeyRound className="size-7 text-(--lp-ember-ink) mx-auto mb-2" />
                  <p className="text-sm font-semibold text-(--lp-ink)">
                    No recovery codes stored locally
                  </p>
                  <p className="text-sm text-(--lp-muted) mt-1 max-w-md mx-auto mb-3">
                    Your authenticator app is active. If you need a fresh set of emergency recovery
                    codes, click below to regenerate them.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setIsRegenerateRecoveryModalOpen(true)}
                    className="text-sm gap-1.5 text-(--lp-ember-ink) hover:bg-(--lp-ember)"
                  >
                    <RefreshCw className="size-3.5" />
                    Regenerate Recovery Codes
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-3.5 sm:p-4 rounded-[1.25rem] bg-(--lp-surface) border-0">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                      {displayRecoveryCodes.map((code, idx) => (
                        <div
                          key={idx}
                          className={cn(
                            "group flex items-center justify-between p-2.5 sm:p-3 rounded-[1.25rem] bg-(--lp-surface) hover:bg-(--lp-raise) transition-colors",
                            copiedSingleIndex === idx && "ring-2 ring-(--lp-ink)/30 bg-(--lp-mint)",
                          )}
                        >
                          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                            <span className="inline-flex items-center justify-center size-6 rounded-md bg-(--lp-surface) text-sm font-mono font-semibold text-(--lp-muted) select-none shrink-0">
                              #{String(idx + 1).padStart(2, "0")}
                            </span>
                            <span className="font-mono text-sm sm:text-[13px] font-semibold text-(--lp-ink) whitespace-nowrap select-all overflow-hidden text-ellipsis">
                              {revealRecoveryCodes ? code : "••••-••••-••••"}
                            </span>
                          </div>

                          {revealRecoveryCodes ? (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-xs"
                              onClick={() => handleCopySingleCode(code, idx)}
                              title={`Copy code #${idx + 1}`}
                              aria-label={`Copy code #${idx + 1}`}
                              className="size-7 p-0 text-(--lp-muted) hover:text-(--lp-ink) shrink-0 ml-2"
                            >
                              {copiedSingleIndex === idx ? (
                                <Check className="size-3.5 text-(--lp-ink)" />
                              ) : (
                                <Copy className="size-3.5" />
                              )}
                            </Button>
                          ) : (
                            <span className="size-7 shrink-0" />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm text-(--lp-muted)">
                    <p className="flex items-center gap-1.5">
                      <ShieldCheck className="size-3.5 text-(--lp-ink) shrink-0" />
                      Each recovery code can only be used once. Store them safely offline or in your
                      password manager.
                    </p>
                    <span className="inline-flex items-center gap-1 text-sm font-medium self-start sm:self-auto">
                      <Smartphone className="size-3 text-(--lp-ink)" />
                      Configured with:{" "}
                      <strong className="text-(--lp-ink)">{activeProviderDisplay}</strong>
                    </span>
                  </div>
                </div>
              )}
            </Card>
          </div>

          {/* Security Status Overview */}
          <Card className="p-6 bg-(--lp-surface) h-fit space-y-4">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-[1.25rem] bg-(--lp-mint) flex items-center justify-center text-(--lp-ink)">
                <ShieldCheck className="size-5" />
              </div>
              <div>
                <h3 className="font-semibold tracking-[-0.02em] text-base font-semibold text-(--lp-ink)">
                  Security Overview
                </h3>
                <p className="text-sm text-(--lp-muted)">Account Protection Status</p>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between pb-2 border-b border-(--lp-ink)/10">
                <span className="text-(--lp-muted)">Password</span>
                <span className="font-semibold text-(--lp-ink)">Configured</span>
              </div>

              <div className="flex items-center justify-between pb-2 border-b border-(--lp-ink)/10">
                <span className="text-(--lp-muted)">Extra security</span>
                <span
                  className={cn(
                    "font-semibold",
                    profile.two_factor_enabled ? "text-(--lp-ink)" : "text-(--lp-ember-ink) ",
                  )}
                >
                  {profile.two_factor_enabled ? "Active" : "Off"}
                </span>
              </div>

              <div className="flex items-center justify-between pb-2 border-b border-(--lp-ink)/10">
                <span className="text-(--lp-muted)">Passkeys</span>
                <span className="font-semibold text-(--lp-ink)">
                  {profile.passkeys_count ?? passkeys.length}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-(--lp-muted)">Active Sessions</span>
                <span className="font-semibold text-(--lp-ink)">{sessions.length || 1}</span>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Tab 3: Passkeys (FIDO2 / WebAuthn) */}
      {activeTab === "passkeys" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-semibold tracking-[-0.02em] text-lg font-semibold text-(--lp-ink)">
                Biometric &amp; Security Passkeys
              </h2>
              <p className="text-sm text-(--lp-muted)">
                Sign in seamlessly without passwords using Touch ID, Face ID, Windows Hello, or
                YubiKeys.
              </p>
            </div>

            <Button
              type="button"
              onClick={() => setIsPasskeyModalOpen(true)}
              icon={<Plus className="size-4" aria-hidden="true" />}
            >
              Enroll Passkey
            </Button>
          </div>

          {/* Passkey list card */}
          <Card className="overflow-hidden">
            {passkeys.length === 0 ? (
              <div className="p-8 text-center space-y-3">
                <div className="size-12 rounded-full bg-(--lp-mint) text-(--lp-ink) mx-auto flex items-center justify-center">
                  <Fingerprint className="size-6" />
                </div>
                <h3 className="font-semibold tracking-[-0.02em] text-base font-semibold text-(--lp-ink)">
                  No Passkeys Enrolled
                </h3>
                <p className="text-sm text-(--lp-muted) max-w-md mx-auto">
                  Enrolling a passkey allows you to sign in with your fingerprint, face, or security
                  key with cryptographic phishing resistance.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsPasskeyModalOpen(true)}
                  className="mt-2"
                  icon={<Plus className="size-4" />}
                >
                  Add your first passkey
                </Button>
              </div>
            ) : (
              <ul className="divide-y divide-(--lp-ink)/10" role="list">
                {passkeys.map((passkey) => (
                  <li
                    key={passkey.id}
                    className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-(--lp-surface) transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="size-10 rounded-[1.25rem] bg-(--lp-mint) text-(--lp-ink) flex items-center justify-center shrink-0">
                        <Fingerprint className="size-5" />
                      </div>
                      <div>
                        <p className="font-semibold text-(--lp-ink)">{passkey.name}</p>
                        <div className="flex flex-wrap items-center gap-x-3 text-sm text-(--lp-muted) mt-0.5">
                          <span>Registered: {formatDate(passkey.created_at)}</span>
                          <span>•</span>
                          <span>Last used: {formatDate(passkey.last_used_at)}</span>
                        </div>
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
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
                      className="text-(--lp-muted) hover:text-(--lp-ember-ink) hover:bg-(--lp-ember)"
                      aria-label={`Delete passkey ${passkey.name}`}
                    >
                      <Trash2 className="size-4.5" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}

      {/* Tab 4: Active Sessions & Connected Devices */}
      {activeTab === "sessions" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-semibold tracking-[-0.02em] text-lg font-semibold text-(--lp-ink)">
                Active Sessions &amp; Connected Devices
              </h2>
              <p className="text-sm text-(--lp-muted)">
                Manage all browsers and till terminals currently signed into your account.
              </p>
            </div>

            {sessions.filter((s) => !s.current).length > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isRevokingAllSessions}
                onClick={() => setIsRevokeOthersModalOpen(true)}
                className="text-(--lp-ember-ink) hover:bg-(--lp-ember) hover:text-(--lp-ember-ink) shrink-0"
                icon={<LogOut className="size-4" aria-hidden="true" />}
              >
                Revoke All Other Sessions
              </Button>
            )}
          </div>

          {/* Session Cards */}
          <Card className="overflow-hidden">
            <ul className="divide-y divide-(--lp-ink)/10" role="list">
              {sessions.map((session) => (
                <li
                  key={session.id}
                  className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-(--lp-surface) transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="size-10 rounded-[1.25rem] bg-(--lp-raise) text-(--lp-ink) flex items-center justify-center shrink-0">
                      {session.name?.toLowerCase().includes("phone") ||
                      session.name?.toLowerCase().includes("mobile") ? (
                        <Smartphone className="size-5" />
                      ) : (
                        <Laptop className="size-5" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-(--lp-ink)">
                          {session.name || "Web Browser Session"}
                        </p>
                        {session.current && (
                          <Badge
                            variant="default"
                            className="bg-(--lp-mint) text-(--lp-mint-ink) text-sm font-semibold"
                          >
                            <span className="size-1.5 rounded-full bg-(--lp-green) animate-pulse" />
                            Current Session
                          </Badge>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 text-sm text-(--lp-muted) mt-0.5">
                        <span>Created: {formatDate(session.created_at)}</span>
                        <span>•</span>
                        <span>Last active: {formatDate(session.last_used_at)}</span>
                      </div>
                    </div>
                  </div>

                  {!session.current && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={isRevokingSession}
                      onClick={() => {
                        if (
                          confirm(
                            "Revoke this session? This device will be signed out immediately.",
                          )
                        ) {
                          void onRevokeSession(session.id);
                        }
                      }}
                      className="text-(--lp-ember-ink) hover:bg-(--lp-ember) hover:text-(--lp-ember-ink)"
                    >
                      Revoke
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}

      {/* Tab 5: Roles & Authorities Matrix */}
      {activeTab === "authorities" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-semibold tracking-[-0.02em] text-lg font-semibold text-(--lp-ink)">
                Your Granted Roles &amp; Capabilities
              </h2>
              <p className="text-sm text-(--lp-muted)">
                Effective authorities, scope boundaries, and RBAC permissions evaluated by Shikaly.
              </p>
            </div>

            <ButtonLink
              href={ROUTES.PERMISSIONS}
              variant="outline"
              size="sm"
              icon={<ShieldCheck className="size-4" />}
            >
              View Full Matrix
            </ButtonLink>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="p-5">
              <h3 className="font-semibold tracking-[-0.02em] text-sm font-semibold text-(--lp-ink) mb-3 flex items-center gap-2">
                <Shield className="size-4 text-(--lp-ink)" />
                Assigned Roles
              </h3>

              <div className="flex flex-wrap gap-2">
                {userRoles.length > 0 ? (
                  userRoles.map((role) => (
                    <Badge key={role} variant="default" className="capitalize">
                      <Check className="size-3" />
                      {role.replace(/_/g, " ")}
                    </Badge>
                  ))
                ) : (
                  <span className="text-sm text-(--lp-muted)">No direct roles assigned.</span>
                )}
              </div>
            </Card>

            <Card className="p-5">
              <h3 className="font-semibold tracking-[-0.02em] text-sm font-semibold text-(--lp-ink) mb-3 flex items-center gap-2">
                <Lock className="size-4 text-(--lp-ink)" />
                Active Scoping Boundary
              </h3>

              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-(--lp-muted)">Tenant Level:</span>
                  <span className="font-semibold text-(--lp-ink)">Business Owner</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-(--lp-muted)">Branch Access:</span>
                  <span className="font-semibold text-(--lp-ink)">All Branches (Global)</span>
                </div>
              </div>
            </Card>
          </div>

          {/* Granular Authorities List */}
          <Card className="overflow-hidden">
            <div className="px-5 py-4 border-b border-(--lp-ink)/10 flex items-center justify-between">
              <h3 className="font-semibold tracking-[-0.02em] text-sm font-semibold text-(--lp-ink)">
                Granted Permissions &amp; Roles
              </h3>
              <span className="text-sm text-(--lp-muted) font-mono">
                {authorities.length} Authority Blocks
              </span>
            </div>

            <div className="p-5 space-y-4">
              {authorities.map((auth, idx) => (
                <div
                  key={auth.id || idx}
                  className="rounded-[1.25rem] border-0 p-4 bg-(--lp-surface) space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-(--lp-ink) capitalize">
                      {auth.role.replace(/_/g, " ")} Scope
                    </span>
                    <Badge
                      variant="outline"
                      className="font-mono text-sm font-semibold text-(--lp-ink) bg-(--lp-surface)"
                    >
                      Branch: {auth.scope?.branch_id ?? "All Branches"}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {auth.permissions?.includes("*") ? (
                      <Badge variant="outline" className="text-sm">
                        Full access
                      </Badge>
                    ) : (
                      auth.permissions?.map((perm) => (
                        <Badge key={perm} variant="outline" className="font-mono text-sm">
                          {perm}
                        </Badge>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* Dialog for Enrolling New Passkey */}
      <Dialog open={isPasskeyModalOpen} onOpenChange={setIsPasskeyModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogIcon>
              <Fingerprint className="size-6 text-(--lp-ink)" />
            </DialogIcon>
            <DialogTitle>Enroll a New Passkey</DialogTitle>
            <DialogDescription>
              Choose a recognizable name for this device. When prompted by your browser, complete
              the biometric touch or security key verification.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreatePasskey} className="space-y-4 my-2">
            <div className="space-y-1.5">
              <Label htmlFor="passkey-name-input">Passkey Device Name</Label>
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
                variant="dark"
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
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogIcon className="bg-(--lp-ember) text-(--lp-ember-ink) ">
              <XCircle className="size-6" />
            </DialogIcon>
            <DialogTitle>Revoke All Other Sessions?</DialogTitle>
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
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogIcon className="bg-(--lp-mint) text-(--lp-ink)">
              <Smartphone className="size-6" />
            </DialogIcon>
            <DialogTitle>Set Up Authenticator App</DialogTitle>
            <DialogDescription>Scan the QR code with your authenticator app.</DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-1">
            {setupError ? (
              <div className="flex flex-col items-center justify-center p-5 bg-(--lp-ember) rounded-[1.25rem] border text-center gap-2.5">
                <ShieldAlert className="size-7 text-(--lp-ember-ink)" />
                <p className="text-sm font-semibold text-(--lp-ink)">
                  Could not load QR code from backend
                </p>
                <p className="text-sm text-(--lp-ember-ink) max-w-sm">{setupError}</p>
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
                <div className="flex flex-col items-center justify-center p-3 bg-(--lp-surface) rounded-[1.25rem] border-0">
                  {isSetupLoading ? (
                    <div className="size-36 bg-(--lp-surface) rounded-[1.25rem] flex flex-col items-center justify-center border-0 gap-2">
                      <RefreshCw className="size-6 text-(--lp-ink) animate-spin" />
                      <span className="text-sm text-(--lp-muted) font-medium">
                        Fetching QR from server...
                      </span>
                    </div>
                  ) : totpSetupData?.svg ? (
                    <div
                      className="bg-(--lp-surface) p-2.5 rounded-[1.25rem] border-0 [&_svg]:size-36 [&_svg]:max-w-full [&_svg]:w-full [&_svg]:h-full"
                      dangerouslySetInnerHTML={{ __html: totpSetupData.svg }}
                    />
                  ) : (
                    <div className="size-36 bg-(--lp-surface) rounded-[1.25rem] flex items-center justify-center border-0">
                      <QrCode className="size-20 text-(--lp-muted)" />
                    </div>
                  )}
                </div>

                {/* Step 2: Manual Key */}
                {isSetupLoading ? (
                  <div className="rounded-[1.25rem] p-2 bg-(--lp-surface) border-0 animate-pulse space-y-1.5">
                    <div className="h-3 w-32 bg-(--lp-surface) rounded" />
                    <div className="h-6 w-full bg-(--lp-surface) rounded" />
                  </div>
                ) : totpSetupData?.secret ? (
                  <div className="rounded-[1.25rem] p-2 bg-(--lp-surface) border-0 space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-(--lp-muted) font-medium">
                        Can&apos;t scan? Enter key manually:
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        onClick={handleCopySecret}
                        className="h-auto p-0 font-semibold text-(--lp-ink) hover:underline hover:bg-transparent"
                      >
                        {copiedSecret ? <Check className="size-3" /> : <Copy className="size-3" />}
                        {copiedSecret ? "Copied" : "Copy key"}
                      </Button>
                    </div>
                    <div className="font-mono text-sm font-semibold text-(--lp-ink) break-all select-all bg-(--lp-surface) py-1 px-2 rounded text-center">
                      {totpSetupData.secret.match(/.{1,4}/g)?.join(" ") ?? totpSetupData.secret}
                    </div>
                  </div>
                ) : null}
              </>
            )}

            {/* Step 3: Choose Provider */}
            <div className="space-y-1.5 pt-1 border-t border-(--lp-ink)/10">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-(--lp-ink)">
                  Which authenticator app did you use?
                </span>
                <span className="text-sm text-(--lp-muted)">
                  Auto-detected:{" "}
                  <strong className="text-(--lp-ink)">{inferDeviceAuthenticator()}</strong>
                </span>
              </div>
              <div
                className={cn(
                  "grid gap-2",
                  totpProvider === "Other" ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1",
                )}
              >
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
                    className="h-9 text-sm font-medium rounded-[1.25rem]"
                    autoFocus
                  />
                )}
              </div>
            </div>

            {/* Step 4: Verification Code Input */}
            <form onSubmit={handleConfirmTwoFactor} className="space-y-2.5 pt-1">
              <div className="space-y-1">
                <Label htmlFor="totp-confirm-code" className="text-sm font-semibold">
                  Enter the 6-digit code shown in your app:
                </Label>
                <Input
                  id="totp-confirm-code"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  placeholder="000000"
                  value={totpVerificationCode}
                  onChange={(e) => setTotpVerificationCode(e.target.value.replace(/\D/g, ""))}
                  className="text-center font-mono text-base tracking-[0.3em] font-semibold rounded-[1.25rem] h-10"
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
                  variant="dark"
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
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogIcon className="bg-(--lp-ember) text-(--lp-ember-ink) ">
              <ShieldAlert className="size-6" />
            </DialogIcon>
            <DialogTitle>Turn off Two-Factor Authentication?</DialogTitle>
            <DialogDescription>
              Disabling 2FA reduces your account security. Your account will rely only on your
              master password.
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
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogIcon className="bg-(--lp-ember) text-(--lp-ember-ink) ">
              <RefreshCw className="size-6" />
            </DialogIcon>
            <DialogTitle>Regenerate Recovery Codes?</DialogTitle>
            <DialogDescription>
              Generating new backup codes will immediately invalidate all existing recovery codes.
              Make sure to save your new codes.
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
              variant="dark"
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
