"use client";

import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Filter,
  Layers,
  Lock,
  Plus,
  Receipt,
  RefreshCw,
  Scale,
  Search,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { useId, useMemo, useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DatePicker } from "@/components/ui/date-picker";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type {
  IAuthority,
  IClosePeriodRequest,
  ICurrency,
  ICreateAccountRequest,
  IJournalEntry,
  ILedgerAccount,
  ILedgerSummary,
  IPostJournalRequest,
  ITrialBalance,
  TLedgerAccountType,
  TMembershipRole,
} from "@/interface";
import {
  can,
  currencyExponent,
  formatDayISO,
  formatMoney,
  isBusinessAdmin,
  majorToMinor,
  minorToMajor,
} from "@/lib";
import { formatReferenceCode } from "@/lib/utils";

export interface LedgerViewProps {
  role?: TMembershipRole;
  authorities?: IAuthority[];
  accounts?: ILedgerAccount[];
  trialBalance?: ITrialBalance;
  entries?: IJournalEntry[];
  summary?: ILedgerSummary;
  isLoading?: boolean;
  asOfDate?: string;
  currency: string;
  currencies?: ICurrency[];
  onAsOfDateChange?: (date: string) => void;
  onCurrencyChange?: (currency: string) => void;
  onCreateAccount?: (data: ICreateAccountRequest) => Promise<unknown>;
  onPostJournal?: (data: IPostJournalRequest) => Promise<unknown>;
  onClosePeriod?: (data: IClosePeriodRequest) => Promise<unknown>;
  onExportCsv?: () => void;
}

type TLedgerTab = "accounts" | "trial-balance" | "entries";

interface JournalLineInput {
  account_code: string;
  debit_major: string;
  credit_major: string;
}

const ACCOUNT_TYPE_LABELS: Record<TLedgerAccountType, string> = {
  asset: "Asset",
  liability: "Liability",
  equity: "Equity",
  income: "Income / Revenue",
  expense: "Expense",
};

const ACCOUNT_TYPE_BADGES: Record<TLedgerAccountType, { variant: "forest" | "warning" | "violet" | "success" | "destructive" | "outline"; label: string }> = {
  asset: { variant: "forest", label: "Asset (1xxx)" },
  liability: { variant: "warning", label: "Liability (2xxx)" },
  equity: { variant: "violet", label: "Equity (3xxx)" },
  income: { variant: "success", label: "Income (4xxx)" },
  expense: { variant: "destructive", label: "Expense (5xxx/6xxx)" },
};

function formatSourceType(sourceType: string): string {
  switch (sourceType) {
    case "manual_journal":
      return "Manual Journal";
    case "pos_order":
      return "POS Order Sale";
    case "stock_purchase":
      return "Stock Purchase";
    case "inventory_adjustment":
      return "Stock Adjustment";
    case "cogs":
      return "Cost of Goods Sold";
    case "payout":
      return "Settlement Payout";
    default:
      return sourceType
        .split("_")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
  }
}

const NO_CURRENCIES: ICurrency[] = [];

export function LedgerView({
  role = "owner",
  authorities,
  accounts = [],
  trialBalance,
  entries = [],
  summary,
  isLoading = false,
  asOfDate,
  currency,
  currencies: currencyOptions = NO_CURRENCIES,
  onAsOfDateChange,
  onCurrencyChange,
  onCreateAccount,
  onPostJournal,
  onClosePeriod,
  onExportCsv,
}: LedgerViewProps) {
  const isOwnerLike = authorities
    ? isBusinessAdmin(authorities) || can(authorities, "ledger.post")
    : role === "owner" || role === "business_administrator";

  const [activeTab, setActiveTab] = useState<TLedgerTab>("accounts");

  // Filter states
  const [accountSearch, setAccountSearch] = useState("");
  const [accountTypeFilter, setAccountTypeFilter] = useState<string>("all");
  const [sourceTypeFilter, setSourceTypeFilter] = useState<string>("all");
  const [entrySearch, setEntrySearch] = useState("");

  // Dialog states
  const [isPostJournalOpen, setIsPostJournalOpen] = useState(false);
  const [isNewAccountOpen, setIsNewAccountOpen] = useState(false);
  const [isClosePeriodOpen, setIsClosePeriodOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Post Journal Form State
  const [journalMemo, setJournalMemo] = useState("");
  const [journalCurrency, setJournalCurrency] = useState(currency);
  const exponentOf = (code: string) =>
    currencyOptions.find((option) => option.code === code)?.decimals ?? currencyExponent(code);
  const exponent = exponentOf(currency);
  const journalExponent = exponentOf(journalCurrency);
  const [journalLines, setJournalLines] = useState<JournalLineInput[]>([
    { account_code: accounts[0]?.code ?? "1000", debit_major: "", credit_major: "" },
    { account_code: accounts[1]?.code ?? "4000", debit_major: "", credit_major: "" },
  ]);

  // Create Account Form State
  const [newAccountCode, setNewAccountCode] = useState("");
  const [newAccountName, setNewAccountName] = useState("");
  const [newAccountType, setNewAccountType] = useState<TLedgerAccountType>("asset");
  const [newAccountCurrency, setNewAccountCurrency] = useState(currency);

  // Close Period Form State
  const [periodStartDate, setPeriodStartDate] = useState(() => {
    const now = new Date();
    return formatDayISO(new Date(now.getFullYear(), now.getMonth(), 1));
  });
  const [periodEndDate, setPeriodEndDate] = useState(() => formatDayISO(new Date()));

  // Unique accessible IDs
  const accountSearchId = useId();
  const entrySearchId = useId();
  const journalMemoId = useId();
  const newAccountCodeId = useId();
  const newAccountNameId = useId();
  const periodStartId = useId();
  const periodEndId = useId();
  const asOfDateInputId = useId();

  // Summary Metrics calculations (backend precomputed)
  const totalAccountCount = summary?.total_accounts ?? accounts.length;
  const accountsByType = summary?.accounts_by_type ?? { asset: 0, liability: 0, equity: 0, income: 0, expense: 0 };

  const totalDebitsMinor = summary?.trial_balance.total_debits_minor ?? trialBalance?.total_debits_minor ?? 0;
  const totalCreditsMinor = summary?.trial_balance.total_credits_minor ?? trialBalance?.total_credits_minor ?? 0;
  const isTrialBalanced = summary?.trial_balance.is_balanced ?? trialBalance?.is_balanced ?? totalDebitsMinor === totalCreditsMinor;
  const trialBalanceDifferenceMinor = summary?.trial_balance.difference_minor ?? trialBalance?.difference_minor ?? Math.abs(totalDebitsMinor - totalCreditsMinor);

  const totalEntriesCount = summary?.total_entries ?? entries.length;
  const totalJournalLines = summary?.total_journal_lines ?? 0;
  const entryBreakdown = summary?.entry_breakdown ?? { manual: 0, automated: 0 };

  // Journal Line Balancing Calculations
  const calculatedJournalTotals = useMemo(() => {
    let debitMinor = 0;
    let creditMinor = 0;

    for (const line of journalLines) {
      const d = parseFloat(line.debit_major);
      const c = parseFloat(line.credit_major);
      if (!Number.isNaN(d) && d > 0) debitMinor += majorToMinor(d, journalExponent);
      if (!Number.isNaN(c) && c > 0) creditMinor += majorToMinor(c, journalExponent);
    }

    const differenceMinor = Math.abs(debitMinor - creditMinor);
    const isBalanced = debitMinor > 0 && debitMinor === creditMinor;

    return { debitMinor, creditMinor, differenceMinor, isBalanced };
  }, [journalLines, journalExponent]);

  // Filtered Accounts
  const filteredAccounts = useMemo(() => {
    return accounts.filter((acc) => {
      if (accountTypeFilter !== "all" && acc.type !== accountTypeFilter) {
        return false;
      }
      if (accountSearch.trim()) {
        const q = accountSearch.toLowerCase();
        return acc.code.toLowerCase().includes(q) || acc.name.toLowerCase().includes(q);
      }
      return true;
    });
  }, [accounts, accountTypeFilter, accountSearch]);

  // Filtered Journal Entries
  const filteredEntries = useMemo(() => {
    return entries.filter((entry) => {
      if (sourceTypeFilter !== "all" && entry.source_type !== sourceTypeFilter) {
        return false;
      }
      if (entrySearch.trim()) {
        const q = entrySearch.toLowerCase();
        const matchesMemo = entry.memo?.toLowerCase().includes(q);
        const matchesId = entry.id.toLowerCase().includes(q);
        const matchesAccount = entry.entries?.some(
          (line) =>
            line.account_code?.toLowerCase().includes(q) ||
            line.account_name?.toLowerCase().includes(q)
        );
        return Boolean(matchesMemo || matchesId || matchesAccount);
      }
      return true;
    });
  }, [entries, sourceTypeFilter, entrySearch]);

  const handleOpenPostJournal = (initialAccountCode?: string) => {
    setJournalMemo("");
    setJournalCurrency(currency);
    setJournalLines([
      {
        account_code: initialAccountCode || accounts[0]?.code || "1000",
        debit_major: "",
        credit_major: "",
      },
      {
        account_code: accounts.find((a) => a.code !== initialAccountCode)?.code || "4000",
        debit_major: "",
        credit_major: "",
      },
    ]);
    setIsPostJournalOpen(true);
  };

  const handleAddJournalLine = () => {
    setJournalLines((prev) => [
      ...prev,
      {
        account_code: accounts[0]?.code || "1000",
        debit_major: "",
        credit_major: "",
      },
    ]);
  };

  const handleRemoveJournalLine = (index: number) => {
    if (journalLines.length <= 2) {
      toast.error("Double-entry journals require at least two legs.");
      return;
    }
    setJournalLines((prev) => prev.filter((_, i) => i !== index));
  };

  const handleJournalLineChange = (
    index: number,
    field: "account_code" | "debit_major" | "credit_major",
    val: string
  ) => {
    setJournalLines((prev) =>
      prev.map((line, i) => {
        if (i !== index) return line;
        if (field === "debit_major") {
          return { ...line, debit_major: val, credit_major: val ? "" : line.credit_major };
        }
        if (field === "credit_major") {
          return { ...line, credit_major: val, debit_major: val ? "" : line.debit_major };
        }
        return { ...line, [field]: val };
      })
    );
  };

  const handleSubmitJournal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!journalMemo.trim()) {
      toast.error("Please provide a memo or description for this journal.");
      return;
    }
    if (!calculatedJournalTotals.isBalanced) {
      toast.error(
        `Journal entry is out of balance by ${formatMoney(
          calculatedJournalTotals.differenceMinor,
          journalCurrency
        )}. Total debits must equal total credits.`
      );
      return;
    }
    if (!onPostJournal) return;

    setIsSubmitting(true);
    try {
      const payload: IPostJournalRequest = {
        memo: journalMemo.trim(),
        currency: journalCurrency,
        entries: journalLines.map((line) => {
          const debitMinor = line.debit_major ? majorToMinor(parseFloat(line.debit_major), journalExponent) : 0;
          const creditMinor = line.credit_major ? majorToMinor(parseFloat(line.credit_major), journalExponent) : 0;
          return {
            account_code: line.account_code,
            debit_minor: debitMinor,
            credit_minor: creditMinor,
          };
        }),
      };

      await onPostJournal(payload);
      toast.success("Balanced journal entry posted to general ledger successfully.");
      setIsPostJournalOpen(false);
    } catch {
      // Toast handled by error interceptor/caller
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitNewAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAccountCode.trim() || !newAccountName.trim()) {
      toast.error("Both account code and account name are required.");
      return;
    }
    if (!onCreateAccount) return;

    setIsSubmitting(true);
    try {
      await onCreateAccount({
        code: newAccountCode.trim(),
        name: newAccountName.trim(),
        type: newAccountType,
        currency: newAccountCurrency,
      });
      toast.success(`Account ${newAccountCode.trim()} created successfully.`);
      setIsNewAccountOpen(false);
      setNewAccountCode("");
      setNewAccountName("");
    } catch {
      // Toast handled by error interceptor/caller
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitClosePeriod = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!periodStartDate || !periodEndDate) {
      toast.error("Both start date and end date are required.");
      return;
    }
    if (periodStartDate > periodEndDate) {
      toast.error("Start date must be before or equal to end date.");
      return;
    }
    if (!onClosePeriod) return;

    setIsSubmitting(true);
    try {
      await onClosePeriod({
        starts_on: periodStartDate,
        ends_on: periodEndDate,
      });
      toast.success(`Accounting period (${periodStartDate} to ${periodEndDate}) locked.`);
      setIsClosePeriodOpen(false);
    } catch {
      // Toast handled by error interceptor/caller
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExportTrialBalance = () => {
    if (onExportCsv) {
      onExportCsv();
      return;
    }
    if (!trialBalance || !trialBalance.accounts.length) {
      toast.error("No trial balance data available to export.");
      return;
    }

    const headers = ["Account Code", "Account Name", "Type", `Debit (${currency})`, `Credit (${currency})`];
    const rows = trialBalance.accounts.map((a) => [
      `"${a.code}"`,
      `"${a.name.replace(/"/g, '""')}"`,
      `"${a.type}"`,
      minorToMajor(a.debit_minor, exponent).toFixed(exponent),
      minorToMajor(a.credit_minor, exponent).toFixed(exponent),
    ]);
    rows.push([
      '"TOTAL"',
      '""',
      '""',
      minorToMajor(trialBalance.total_debits_minor, exponent).toFixed(exponent),
      minorToMajor(trialBalance.total_credits_minor, exponent).toFixed(exponent),
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `trial_balance_${trialBalance.as_of_date || "today"}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Trial balance exported to CSV.");
  };

  return (
    <div className="space-y-6">
      {/* 1. Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-block text-xs font-semibold uppercase tracking-wider text-forest dark:text-mint">
            Financial Ledger & Governance
          </span>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-charcoal sm:text-3xl dark:text-foreground">
            General Ledger & Accounting
          </h1>
          <p className="mt-1 text-sm text-stone dark:text-muted-foreground">
            Double-entry chart of accounts, balanced journal postings, audit trail, and real-time trial balance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isOwnerLike && (
            <>
              <Button
                variant="forest"
                size="sm"
                onClick={() => handleOpenPostJournal()}
              >
                <Plus className="size-4" aria-hidden="true" />
                <span>Post Journal</span>
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsNewAccountOpen(true)}
              >
                <Plus className="size-4" aria-hidden="true" />
                <span>New Account</span>
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsClosePeriodOpen(true)}
              >
                <Lock className="size-4 text-stone dark:text-muted-foreground" aria-hidden="true" />
                <span>Close Period</span>
              </Button>
            </>
          )}
        </div>
      </div>

      {/* 2. Top Metric Cards (Tactile Neo-Brutalist Craft) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Metric 1: Real-time Trial Balance Parity */}
        <Card
          variant="interactive"
          className="p-5 cursor-pointer"
          onClick={() => setActiveTab("trial-balance")}
          title="Click to view Trial Balance"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-stone dark:text-muted-foreground">
              Trial Balance Status
            </span>
            <div
              className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-extrabold ${
                isTrialBalanced
                  ? "bg-forest/15 text-forest dark:bg-mint/15 dark:text-mint"
                  : "bg-destructive/15 text-destructive"
              }`}
            >
              {isTrialBalanced ? (
                <>
                  <CheckCircle2 className="size-3.5" aria-hidden="true" />
                  <span>Balanced</span>
                </>
              ) : (
                <>
                  <AlertCircle className="size-3.5" aria-hidden="true" />
                  <span>Discrepancy</span>
                </>
              )}
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-2xl font-black tracking-tight text-charcoal sm:text-3xl dark:text-foreground">
              {formatMoney(totalDebitsMinor, currency)}
            </span>
            <span className="text-xs text-stone dark:text-muted-foreground">Total Debits</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-stone border-t border-border/60 pt-2 dark:text-muted-foreground">
            <span>Total Credits: {formatMoney(totalCreditsMinor, currency)}</span>
            <span>Diff: {formatMoney(trialBalanceDifferenceMinor, currency)}</span>
          </div>
        </Card>

        {/* Metric 2: Chart of Accounts Depth */}
        <Card
          variant="interactive"
          className="p-5 cursor-pointer"
          onClick={() => setActiveTab("accounts")}
          title="Click to view Chart of Accounts"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-stone dark:text-muted-foreground">
              Chart of Accounts
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-stone/10 px-2 py-0.5 text-xs font-bold text-stone dark:bg-muted dark:text-muted-foreground">
              <Layers className="size-3" aria-hidden="true" />
              <span>5 Categories</span>
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-2xl font-black tracking-tight text-charcoal sm:text-3xl dark:text-foreground">
              {totalAccountCount}
            </span>
            <span className="text-xs text-stone dark:text-muted-foreground">Active Accounts</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1 border-t border-border/60 pt-2 text-[11px] font-semibold text-stone dark:text-muted-foreground">
            <span className="rounded bg-forest/10 px-1.5 py-0.5 text-forest dark:bg-mint/10 dark:text-mint">
              {accountsByType.asset} Assets
            </span>
            <span className="rounded bg-amber/10 px-1.5 py-0.5 text-amber dark:bg-amber/20">
              {accountsByType.liability} Liab
            </span>
            <span className="rounded bg-purple/10 px-1.5 py-0.5 text-purple dark:bg-purple/20">
              {accountsByType.equity} Equity
            </span>
            <span className="rounded bg-teal/10 px-1.5 py-0.5 text-teal dark:bg-teal/20">
              {accountsByType.income} Rev
            </span>
            <span className="rounded bg-rose/10 px-1.5 py-0.5 text-rose dark:bg-rose/20">
              {accountsByType.expense} Exp
            </span>
          </div>
        </Card>

        {/* Metric 3: General Journal Postings */}
        <Card
          variant="interactive"
          className="p-5 cursor-pointer"
          onClick={() => setActiveTab("entries")}
          title="Click to view General Journal entries"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-stone dark:text-muted-foreground">
              Journal Postings
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-forest/10 px-2 py-0.5 text-xs font-bold text-forest dark:bg-mint/10 dark:text-mint">
              <Receipt className="size-3" aria-hidden="true" />
              <span>Double-Entry</span>
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-2xl font-black tracking-tight text-charcoal sm:text-3xl dark:text-foreground">
              {totalEntriesCount}
            </span>
            <span className="text-xs text-stone dark:text-muted-foreground">Recorded Entries</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-stone border-t border-border/60 pt-2 dark:text-muted-foreground">
            <span>{totalJournalLines} Line Items</span>
            <span>
              {entryBreakdown.automated} System · {entryBreakdown.manual} Manual
            </span>
          </div>
        </Card>
      </div>

      {/* 3. Segmented Navigation Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-3">
        <div className="seg">
          <button
            type="button"
            onClick={() => setActiveTab("accounts")}
            className={activeTab === "accounts" ? "on" : ""}
          >
            <BookOpen className="inline-block size-3.5 mr-1.5" aria-hidden="true" />
            <span>Chart of Accounts ({accounts.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("trial-balance")}
            className={activeTab === "trial-balance" ? "on" : ""}
          >
            <Scale className="inline-block size-3.5 mr-1.5" aria-hidden="true" />
            <span>Trial Balance</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("entries")}
            className={activeTab === "entries" ? "on" : ""}
          >
            <Receipt className="inline-block size-3.5 mr-1.5" aria-hidden="true" />
            <span>General Journal ({entries.length})</span>
          </button>
        </div>

        {activeTab === "trial-balance" && (
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-stone dark:text-muted-foreground">
              <label htmlFor={asOfDateInputId} className="sr-only">
                As of date
              </label>
              <DatePicker
                id={asOfDateInputId}
                size="sm"
                value={asOfDate || formatDayISO(new Date())}
                onChange={(val) => {
                  if (typeof val === "string") {
                    onAsOfDateChange?.(val);
                  }
                }}
              />
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleExportTrialBalance}
            >
              <Download className="size-3.5 mr-1" aria-hidden="true" />
              <span>Export CSV</span>
            </Button>
          </div>
        )}
      </div>

      {/* TAB 1: CHART OF ACCOUNTS */}
      {activeTab === "accounts" && (
        <div className="space-y-4">
          {/* Toolbar */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative min-w-60 flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-stone dark:text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id={accountSearchId}
                type="search"
                value={accountSearch}
                onChange={(e) => setAccountSearch(e.target.value)}
                placeholder="Search account by code or name (e.g. 1000, Cash)..."
                className="pl-10"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Select value={accountTypeFilter} onValueChange={(val) => setAccountTypeFilter(val ?? "all")}>
                <SelectTrigger className="w-44">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="asset">Assets (1xxx)</SelectItem>
                  <SelectItem value="liability">Liabilities (2xxx)</SelectItem>
                  <SelectItem value="equity">Equity (3xxx)</SelectItem>
                  <SelectItem value="income">Income (4xxx)</SelectItem>
                  <SelectItem value="expense">Expenses (5xxx/6xxx)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Accounts Table */}
          <Card className="overflow-hidden p-0">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-border bg-stone/5 text-xs font-bold uppercase tracking-wider text-stone dark:bg-muted/30 dark:text-muted-foreground">
                  <TableHead className="py-3 px-4 font-bold text-stone dark:text-muted-foreground">Code</TableHead>
                  <TableHead className="py-3 px-4 font-bold text-stone dark:text-muted-foreground">Account Name</TableHead>
                  <TableHead className="py-3 px-4 font-bold text-stone dark:text-muted-foreground">Category</TableHead>
                  <TableHead className="py-3 px-4 text-right font-bold text-stone dark:text-muted-foreground">Debits ({currency})</TableHead>
                  <TableHead className="py-3 px-4 text-right font-bold text-stone dark:text-muted-foreground">Credits ({currency})</TableHead>
                  <TableHead className="py-3 px-4 text-right font-bold text-stone dark:text-muted-foreground">Net Balance ({currency})</TableHead>
                  <TableHead className="py-3 px-4 text-center font-bold text-stone dark:text-muted-foreground">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="py-12 text-center text-stone dark:text-muted-foreground">
                      <RefreshCw className="size-6 animate-spin mx-auto mb-2 text-forest" />
                      <span>Loading chart of accounts...</span>
                    </TableCell>
                  </TableRow>
                ) : filteredAccounts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="py-12 text-center text-stone dark:text-muted-foreground">
                      <p className="font-semibold">No accounts found.</p>
                      <p className="text-xs mt-1">Try adjusting your category filter or search terms.</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAccounts.map((account) => {
                    const badgeInfo = ACCOUNT_TYPE_BADGES[account.type] || {
                      variant: "outline",
                      label: account.type,
                    };

                    return (
                      <TableRow key={account.id}>
                        <TableCell className="py-3.5 px-4 font-mono font-bold text-charcoal dark:text-foreground">
                          <span className="rounded border border-border bg-stone/10 px-2 py-0.5 dark:bg-muted font-bold">
                            {account.code}
                          </span>
                        </TableCell>
                        <TableCell className="py-3.5 px-4 font-semibold text-charcoal dark:text-foreground">
                          {account.name}
                        </TableCell>
                        <TableCell className="py-3.5 px-4">
                          <Badge variant={badgeInfo.variant} className="text-xs font-bold">
                            {badgeInfo.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="py-3.5 px-4 text-right font-mono text-stone dark:text-muted-foreground">
                          {formatMoney(account.total_debit_minor, account.currency)}
                        </TableCell>
                        <TableCell className="py-3.5 px-4 text-right font-mono text-stone dark:text-muted-foreground">
                          {formatMoney(account.total_credit_minor, account.currency)}
                        </TableCell>
                        <TableCell className="py-3.5 px-4 text-right font-mono font-bold text-charcoal dark:text-foreground">
                          {formatMoney(account.balance_minor, account.currency)}
                        </TableCell>
                        <TableCell className="py-3.5 px-4 text-center">
                          {isOwnerLike && (
                            <Button
                              variant="ghost"
                              size="xs"
                              onClick={() => handleOpenPostJournal(account.code)}
                              className="hover:text-forest"
                            >
                              <span>Post Entry</span>
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </Card>
        </div>
      )}

      {/* TAB 2: TRIAL BALANCE */}
      {activeTab === "trial-balance" && (
        <div className="space-y-4">
          {/* Parity Status Banner */}
          <div
            className={`flex items-center gap-3 rounded-[12px] border-[1.5px] p-4 shadow-xs ${
              isTrialBalanced
                ? "border-forest/40 bg-forest/5 text-forest dark:border-mint/40 dark:bg-mint/5 dark:text-mint"
                : "border-destructive/40 bg-destructive/5 text-destructive"
            }`}
          >
            {isTrialBalanced ? (
              <CheckCircle2 className="size-6 shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="size-6 shrink-0" aria-hidden="true" />
            )}
            <div className="flex-1">
              <h2 className="text-sm font-bold">
                {isTrialBalanced
                  ? "Trial balance is strictly balanced."
                  : "Trial balance has a debit/credit discrepancy."}
              </h2>
              <p className="text-xs text-charcoal/80 dark:text-muted-foreground mt-0.5">
                {isTrialBalanced
                  ? `Total debits (${formatMoney(
                      totalDebitsMinor,
                      currency
                    )}) precisely match total credits (${formatMoney(
                      totalCreditsMinor,
                      currency
                    )}) as of ${trialBalance?.as_of_date || "today"}.`
                  : `Discrepancy of ${formatMoney(
                      trialBalanceDifferenceMinor,
                      currency
                    )} detected. Double-entry ledger invariant violated.`}
              </p>
            </div>
          </div>

          {/* Trial Balance Table */}
          <Card className="overflow-hidden p-0">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-border bg-stone/5 text-xs font-bold uppercase tracking-wider text-stone dark:bg-muted/30 dark:text-muted-foreground">
                  <TableHead className="py-3 px-4 font-bold text-stone dark:text-muted-foreground">Account Code</TableHead>
                  <TableHead className="py-3 px-4 font-bold text-stone dark:text-muted-foreground">Account Name</TableHead>
                  <TableHead className="py-3 px-4 font-bold text-stone dark:text-muted-foreground">Category</TableHead>
                  <TableHead className="py-3 px-4 text-right font-bold text-stone dark:text-muted-foreground">Debit Balance ({currency})</TableHead>
                  <TableHead className="py-3 px-4 text-right font-bold text-stone dark:text-muted-foreground">Credit Balance ({currency})</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="py-12 text-center text-stone dark:text-muted-foreground">
                      <RefreshCw className="size-6 animate-spin mx-auto mb-2 text-forest" />
                      <span>Computing trial balance...</span>
                    </TableCell>
                  </TableRow>
                ) : !trialBalance || trialBalance.accounts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="py-12 text-center text-stone dark:text-muted-foreground">
                      <p className="font-semibold">No ledger entries recorded yet.</p>
                      <p className="text-xs mt-1">Post a journal entry or complete a sale to generate ledger balances.</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  trialBalance.accounts.map((row) => (
                    <TableRow key={row.account_id}>
                      <TableCell className="py-3 px-4 font-mono font-bold text-charcoal dark:text-foreground">
                        {row.code}
                      </TableCell>
                      <TableCell className="py-3 px-4 font-semibold text-charcoal dark:text-foreground">
                        {row.name}
                      </TableCell>
                      <TableCell className="py-3 px-4">
                        <span className="text-xs font-bold text-stone uppercase dark:text-muted-foreground">
                          {ACCOUNT_TYPE_LABELS[row.type] || row.type}
                        </span>
                      </TableCell>
                      <TableCell className="py-3 px-4 text-right font-mono font-semibold text-charcoal dark:text-foreground">
                        {row.debit_minor > 0 ? formatMoney(row.debit_minor, currency) : "—"}
                      </TableCell>
                      <TableCell className="py-3 px-4 text-right font-mono font-semibold text-charcoal dark:text-foreground">
                        {row.credit_minor > 0 ? formatMoney(row.credit_minor, currency) : "—"}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
              {trialBalance && trialBalance.accounts.length > 0 && (
                <TableFooter>
                  <TableRow className="border-t-2 border-border bg-stone/10 font-bold text-charcoal dark:bg-muted/40 dark:text-foreground">
                    <TableCell colSpan={3} className="py-3.5 px-4 text-base font-display">
                      Total General Ledger Balance
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-right font-mono text-base text-forest dark:text-mint">
                      {formatMoney(trialBalance.total_debits_minor, currency)}
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-right font-mono text-base text-forest dark:text-mint">
                      {formatMoney(trialBalance.total_credits_minor, currency)}
                    </TableCell>
                  </TableRow>
                </TableFooter>
              )}
            </Table>
          </Card>
        </div>
      )}

      {/* TAB 3: GENERAL JOURNAL (AUDIT TRAIL) */}
      {activeTab === "entries" && (
        <div className="space-y-4">
          {/* Toolbar */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative min-w-60 flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-stone dark:text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id={entrySearchId}
                type="search"
                value={entrySearch}
                onChange={(e) => setEntrySearch(e.target.value)}
                placeholder="Search journals by memo, reference or account..."
                className="pl-10"
              />
            </div>

            <div className="flex items-center gap-2">
              <Select value={sourceTypeFilter} onValueChange={(val) => setSourceTypeFilter(val ?? "all")}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="All Sources" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sources</SelectItem>
                  <SelectItem value="manual_journal">Manual Journals</SelectItem>
                  <SelectItem value="pos_order">POS Orders</SelectItem>
                  <SelectItem value="stock_purchase">Stock Purchases</SelectItem>
                  <SelectItem value="inventory_adjustment">Inventory Adjustments</SelectItem>
                  <SelectItem value="cogs">Cost of Goods Sold</SelectItem>
                  <SelectItem value="payout">Settlement Payouts</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Journal Entries List */}
          {isLoading ? (
            <Card className="p-12 text-center text-stone dark:text-muted-foreground">
              <RefreshCw className="size-6 animate-spin mx-auto mb-2 text-forest" />
              <span>Loading journal entries audit trail...</span>
            </Card>
          ) : filteredEntries.length === 0 ? (
            <Card className="p-12 text-center text-stone dark:text-muted-foreground">
              <Receipt className="size-8 mx-auto mb-2 text-stone/50" />
              <p className="font-semibold text-charcoal dark:text-foreground">No journal entries found</p>
              <p className="text-xs mt-1">Post a manual journal or process a POS sale to see lines here.</p>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredEntries.map((journal) => {
                const totalDebit = journal.total_debit_minor ?? journal.entries.reduce((sum, e) => sum + (e.debit_minor || 0), 0);
                const totalCredit = journal.total_credit_minor ?? journal.entries.reduce((sum, e) => sum + (e.credit_minor || 0), 0);
                const isBalanced = journal.is_balanced ?? (totalDebit === totalCredit);
                const dateLabel = journal.posted_at
                  ? new Date(journal.posted_at).toLocaleString()
                  : "Recently";

                return (
                  <Card
                    key={journal.id}
                    variant="interactive"
                    className="p-5"
                  >
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold bg-stone/10 px-2 py-0.5 rounded text-charcoal dark:bg-muted dark:text-foreground">
                          {formatReferenceCode(journal.id)}
                        </span>
                        <Badge variant="outline" className="text-xs font-bold uppercase tracking-wider">
                          {formatSourceType(journal.source_type)}
                        </Badge>
                        {isBalanced && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-forest dark:text-mint">
                            <CheckCircle2 className="size-3.5" aria-hidden="true" />
                            <span>Balanced Dr/Cr</span>
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 text-xs text-stone dark:text-muted-foreground">
                        <Clock className="size-3.5" aria-hidden="true" />
                        <span>{dateLabel}</span>
                      </div>
                    </div>

                    {journal.memo && (
                      <p className="mt-2 text-sm font-semibold text-charcoal dark:text-foreground">
                        {journal.memo}
                      </p>
                    )}

                    {/* Entry Lines Sub-table */}
                    <div className="mt-3 overflow-hidden rounded-xl border border-border">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-stone/5 font-bold uppercase text-stone border-b border-border dark:bg-muted/20 dark:text-muted-foreground">
                            <TableHead className="py-2 px-3 text-xs font-bold text-stone dark:text-muted-foreground">Account Code</TableHead>
                            <TableHead className="py-2 px-3 text-xs font-bold text-stone dark:text-muted-foreground">Account Name</TableHead>
                            <TableHead className="py-2 px-3 text-right text-xs font-bold text-stone dark:text-muted-foreground">Debit ({currency})</TableHead>
                            <TableHead className="py-2 px-3 text-right text-xs font-bold text-stone dark:text-muted-foreground">Credit ({currency})</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {journal.entries.map((line, idx) => (
                            <TableRow key={line.id || idx}>
                              <TableCell className="py-2 px-3 font-mono font-bold text-charcoal dark:text-foreground">
                                {line.account_code || "—"}
                              </TableCell>
                              <TableCell className="py-2 px-3 font-medium text-charcoal dark:text-foreground">
                                {line.account_name || "Account Entry"}
                              </TableCell>
                              <TableCell className="py-2 px-3 text-right font-mono font-semibold text-charcoal dark:text-foreground">
                                {line.debit_minor > 0
                                  ? formatMoney(line.debit_minor, line.currency || currency)
                                  : "—"}
                              </TableCell>
                              <TableCell className="py-2 px-3 text-right font-mono font-semibold text-charcoal dark:text-foreground">
                                {line.credit_minor > 0
                                  ? formatMoney(line.credit_minor, line.currency || currency)
                                  : "—"}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                        <TableFooter>
                          <TableRow className="bg-stone/10 font-bold border-t border-border dark:bg-muted/40">
                            <TableCell colSpan={2} className="py-2 px-3">
                              Journal Total
                            </TableCell>
                            <TableCell className="py-2 px-3 text-right font-mono text-charcoal dark:text-foreground">
                              {formatMoney(totalDebit, currency)}
                            </TableCell>
                            <TableCell className="py-2 px-3 text-right font-mono text-charcoal dark:text-foreground">
                              {formatMoney(totalCredit, currency)}
                            </TableCell>
                          </TableRow>
                        </TableFooter>
                      </Table>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* DIALOG 1: POST BALANCED JOURNAL ENTRY */}
      <Dialog open={isPostJournalOpen} onOpenChange={setIsPostJournalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-xl font-bold">
              Post Balanced Journal Entry
            </DialogTitle>
            <DialogDescription>
              Record a multi-leg double-entry transaction to the general ledger. Total debits must equal total credits.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitJournal} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2 space-y-1.5">
                <label htmlFor={journalMemoId} className="text-xs font-bold text-charcoal dark:text-foreground">
                  Memo / Purpose *
                </label>
                <Input
                  id={journalMemoId}
                  required
                  value={journalMemo}
                  onChange={(e) => setJournalMemo(e.target.value)}
                  placeholder="e.g. Owner capital injection in cash"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-charcoal dark:text-foreground">
                  Currency
                </label>
                <Select value={journalCurrency} onValueChange={(val) => setJournalCurrency(val ?? currency)}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Currency" />
                  </SelectTrigger>
                  <SelectContent>
                    {currencyOptions.map((option) => (
                      <SelectItem key={option.code} value={option.code}>
                        {option.code} ({option.name})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Multi-leg Rows */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-stone dark:text-muted-foreground">
                  Journal Legs (Min 2)
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddJournalLine}
                  className="h-7 text-xs font-bold"
                >
                  <Plus className="size-3 mr-1" aria-hidden="true" />
                  <span>Add Line</span>
                </Button>
              </div>

              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {journalLines.map((line, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col gap-2 rounded-xl border border-border bg-stone/5 p-3 sm:flex-row sm:items-center dark:bg-muted/20"
                  >
                    <div className="flex-1">
                      <label className="sr-only">Account for leg {idx + 1}</label>
                      <Select
                        value={line.account_code}
                        onValueChange={(val) => handleJournalLineChange(idx, "account_code", val ?? "")}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select Account" />
                        </SelectTrigger>
                        <SelectContent className="max-h-60">
                          {accounts.map((acc) => (
                            <SelectItem key={acc.id} value={acc.code}>
                              <span className="font-mono font-bold mr-1.5">{acc.code}</span>
                              <span>{acc.name}</span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="w-full sm:w-28">
                      <label className="sr-only">Debit amount for leg {idx + 1}</label>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder={`Dr ${formatMoney(0, journalCurrency, journalExponent)}`}
                        value={line.debit_major}
                        onChange={(e) => handleJournalLineChange(idx, "debit_major", e.target.value)}
                        className="font-mono text-sm text-right"
                      />
                    </div>

                    <div className="w-full sm:w-28">
                      <label className="sr-only">Credit amount for leg {idx + 1}</label>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder={`Cr ${formatMoney(0, journalCurrency, journalExponent)}`}
                        value={line.credit_major}
                        onChange={(e) => handleJournalLineChange(idx, "credit_major", e.target.value)}
                        className="font-mono text-sm text-right"
                      />
                    </div>

                    {journalLines.length > 2 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveJournalLine(idx)}
                        className="h-9 px-2 text-stone hover:text-destructive shrink-0"
                        aria-label={`Remove leg ${idx + 1}`}
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Real-time Balancing Status Footer */}
            <div
              className={`rounded-xl border p-3 ${
                calculatedJournalTotals.isBalanced
                  ? "border-forest/40 bg-forest/5 text-forest dark:border-mint/40 dark:bg-mint/5 dark:text-mint"
                  : "border-destructive/40 bg-destructive/5 text-destructive"
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold">
                <span>Total Debits: {formatMoney(calculatedJournalTotals.debitMinor, journalCurrency)}</span>
                <span>Total Credits: {formatMoney(calculatedJournalTotals.creditMinor, journalCurrency)}</span>
                <span>
                  {calculatedJournalTotals.isBalanced
                    ? "✓ Balanced"
                    : `Discrepancy: ${formatMoney(calculatedJournalTotals.differenceMinor, journalCurrency)}`}
                </span>
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsPostJournalOpen(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="forest"
                disabled={isSubmitting || !calculatedJournalTotals.isBalanced}
              >
                {isSubmitting ? "Posting..." : "Post Journal Entry"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* DIALOG 2: CREATE NEW ACCOUNT */}
      <Dialog open={isNewAccountOpen} onOpenChange={setIsNewAccountOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-xl font-bold">
              New Ledger Account
            </DialogTitle>
            <DialogDescription>
              Add a new account to your business chart of accounts.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitNewAccount} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor={newAccountCodeId} className="text-xs font-bold text-charcoal dark:text-foreground">
                Account Code *
              </label>
              <Input
                id={newAccountCodeId}
                required
                value={newAccountCode}
                onChange={(e) => setNewAccountCode(e.target.value)}
                placeholder="e.g. 6010, 1050"
                className="font-mono"
              />
              <p className="text-[11px] text-stone dark:text-muted-foreground">
                Standard codes: 1xxx (Assets), 2xxx (Liabilities), 3xxx (Equity), 4xxx (Income), 5xxx/6xxx (Expenses).
              </p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor={newAccountNameId} className="text-xs font-bold text-charcoal dark:text-foreground">
                Account Name *
              </label>
              <Input
                id={newAccountNameId}
                required
                value={newAccountName}
                onChange={(e) => setNewAccountName(e.target.value)}
                placeholder="e.g. Marketing & Advertising Expenses"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-charcoal dark:text-foreground">
                  Account Type *
                </label>
                <Select
                  value={newAccountType}
                  onValueChange={(val) => setNewAccountType(val as TLedgerAccountType)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="asset">Asset</SelectItem>
                    <SelectItem value="liability">Liability</SelectItem>
                    <SelectItem value="equity">Equity</SelectItem>
                    <SelectItem value="income">Income</SelectItem>
                    <SelectItem value="expense">Expense</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-charcoal dark:text-foreground">
                  Currency *
                </label>
                <Select
                  value={newAccountCurrency}
                  onValueChange={(val) => setNewAccountCurrency(val ?? currency)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {currencyOptions.map((option) => (
                      <SelectItem key={option.code} value={option.code}>
                        {option.code}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsNewAccountOpen(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="forest"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Creating..." : "Create Account"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* DIALOG 3: CLOSE ACCOUNTING PERIOD */}
      <Dialog open={isClosePeriodOpen} onOpenChange={setIsClosePeriodOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-xl font-bold flex items-center gap-2">
              <Lock className="size-5 text-forest" />
              <span>Close Accounting Period</span>
            </DialogTitle>
            <DialogDescription>
              Locks the ledger against retrospective journal postings within the specified date range.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitClosePeriod} className="space-y-4">
            <div className="rounded-xl border border-amber/40 bg-amber/5 p-3 text-xs text-stone dark:text-muted-foreground">
              <span className="font-bold text-amber">Important:</span> Once a period is closed, entries cannot be added or modified in that timeframe.
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label htmlFor={periodStartId} className="text-xs font-bold text-charcoal dark:text-foreground">
                  Starts On *
                </label>
                <DatePicker
                  id={periodStartId}
                  size="sm"
                  value={periodStartDate}
                  onChange={(val) => typeof val === "string" && setPeriodStartDate(val)}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor={periodEndId} className="text-xs font-bold text-charcoal dark:text-foreground">
                  Ends On *
                </label>
                <DatePicker
                  id={periodEndId}
                  size="sm"
                  value={periodEndDate}
                  onChange={(val) => typeof val === "string" && setPeriodEndDate(val)}
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsClosePeriodOpen(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="destructive"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Locking..." : "Confirm & Lock Period"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
