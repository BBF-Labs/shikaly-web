"use client";

import { Combine, Pencil, Plus, Search, Truck } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/dashboard/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { type ColumnDef, DataTable } from "@/components/ui/data-table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { IAuthority, ICreateSupplierRequest, ISupplier } from "@/interface";
import { canAdjustStock, displayName, nameKey } from "@/lib";
import { formatDate } from "@/lib/utils";

import { StockSubnav } from "./stock-subnav";

export interface SuppliersViewProps {
  authorities?: IAuthority[];
  suppliers?: ISupplier[];
  isLoading?: boolean;
  onCreateSupplier?: (body: ICreateSupplierRequest) => Promise<unknown>;
  onUpdateSupplier?: (id: string, body: ICreateSupplierRequest) => Promise<unknown>;
  onMergeSuppliers?: (targetId: string, sourceIds: string[]) => Promise<unknown>;
}

const EMPTY_SUPPLIERS: ISupplier[] = [];

interface ISupplierDraft {
  name: string;
  phone: string;
  email: string;
  notes: string;
}

const EMPTY_DRAFT: ISupplierDraft = { name: "", phone: "", email: "", notes: "" };

export function SuppliersView({
  authorities,
  suppliers = EMPTY_SUPPLIERS,
  isLoading = false,
  onCreateSupplier,
  onUpdateSupplier,
  onMergeSuppliers,
}: SuppliersViewProps) {
  const canManage = canAdjustStock(authorities);

  const [searchQuery, setSearchQuery] = useState("");
  const [editing, setEditing] = useState<ISupplier | "new" | null>(null);
  const [draft, setDraft] = useState<ISupplierDraft>(EMPTY_DRAFT);
  const [isSaving, setIsSaving] = useState(false);

  const [mergeSource, setMergeSource] = useState<ISupplier | null>(null);
  const [mergeTargetId, setMergeTargetId] = useState<string>("");
  const [isMerging, setIsMerging] = useState(false);

  const searchInputId = useId();
  const nameInputId = useId();
  const phoneInputId = useId();
  const emailInputId = useId();
  const notesInputId = useId();

  const filteredSuppliers = useMemo(() => {
    const key = nameKey(searchQuery);
    if (!key) return suppliers;
    return suppliers.filter(
      (supplier) => nameKey(supplier.name).includes(key) || (supplier.phone ?? "").includes(searchQuery.trim()),
    );
  }, [suppliers, searchQuery]);

  const draftDuplicate = useMemo(() => {
    const key = nameKey(draft.name);
    if (!key) return null;
    const currentId = editing && editing !== "new" ? editing.id : null;
    return suppliers.find((supplier) => supplier.id !== currentId && nameKey(supplier.name) === key) ?? null;
  }, [draft.name, editing, suppliers]);

  const openEditor = (supplier: ISupplier | "new") => {
    setDraft(
      supplier === "new"
        ? EMPTY_DRAFT
        : {
            name: supplier.name,
            phone: supplier.phone ?? "",
            email: supplier.email ?? "",
            notes: supplier.notes ?? "",
          },
    );
    setEditing(supplier);
  };

  const openMerge = (supplier: ISupplier) => {
    setMergeSource(supplier);
    setMergeTargetId("");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = displayName(draft.name);
    if (!nameKey(name)) {
      toast.error("Enter a supplier name");
      return;
    }
    const body: ICreateSupplierRequest = {
      name,
      phone: draft.phone.trim() || null,
      email: draft.email.trim() || null,
      notes: draft.notes.trim() || null,
    };

    setIsSaving(true);
    try {
      if (editing === "new") {
        await onCreateSupplier?.(body);
      } else if (editing) {
        await onUpdateSupplier?.(editing.id, body);
      }
      setEditing(null);
    } catch {
      // Error is toasted by the caller
    } finally {
      setIsSaving(false);
    }
  };

  const handleMerge = async () => {
    if (!mergeSource || !mergeTargetId) return;
    setIsMerging(true);
    try {
      await onMergeSuppliers?.(mergeTargetId, [mergeSource.id]);
      setMergeSource(null);
    } catch {
      // Error is toasted by the caller
    } finally {
      setIsMerging(false);
    }
  };

  const mergeTargets = useMemo(
    () => (mergeSource ? suppliers.filter((supplier) => supplier.id !== mergeSource.id) : []),
    [mergeSource, suppliers],
  );
  const mergeTarget = mergeTargets.find((supplier) => supplier.id === mergeTargetId);

  const columns: ColumnDef<ISupplier>[] = useMemo(
    () => [
      {
        id: "name",
        header: "Supplier",
        accessorKey: "name",
        sortable: true,
        cell: ({ row }) => (
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-[1.25rem] bg-(--lp-mint) text-(--lp-ink)">
              <Truck className="size-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="truncate font-medium text-(--lp-ink)">{row.name}</p>
              <p className="truncate text-sm text-(--lp-muted)">
                {[row.phone, row.email].filter(Boolean).join(" · ") || "No contact details"}
              </p>
            </div>
          </div>
        ),
      },
      {
        id: "last_used_at",
        header: "Last used",
        accessorKey: "last_used_at",
        sortable: true,
        cell: ({ row }) => (
          <span className="text-sm text-(--lp-ink) tabular-nums">
            {row.last_used_at ? formatDate(row.last_used_at) : "—"}
          </span>
        ),
      },
      {
        id: "actions",
        header: "",
        headerClassName: "text-right",
        className: "text-right",
        cell: ({ row }) =>
          canManage ? (
            <div className="flex justify-end gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => openEditor(row)}
                aria-label={`Edit ${row.name}`}
                title="Rename or edit"
              >
                <Pencil className="size-4" aria-hidden="true" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => openMerge(row)}
                disabled={suppliers.length < 2}
                aria-label={`Merge ${row.name} into another supplier`}
                title="Merge into another supplier"
              >
                <Combine className="size-4" aria-hidden="true" />
              </Button>
            </div>
          ) : null,
      },
    ],
    [canManage, suppliers.length],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Suppliers"
        description="Everyone you buy stock from. Names are matched loosely, so “Coca-Cola” and “coca cola” are one supplier."
        actions={
          canManage ? (
            <Button
              variant="dark"
              className="h-10 px-4 text-sm"
              onClick={() => openEditor("new")}
            >
              <Plus className="size-4" aria-hidden="true" />
              <span>Add supplier</span>
            </Button>
          ) : null
        }
      />

      <StockSubnav active="suppliers" />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative min-w-0 flex-1 sm:max-w-md">
          <label htmlFor={searchInputId} className="sr-only">
            Search suppliers
          </label>
          <Input
            id={searchInputId}
            placeholder="Search by name or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon={<Search className="size-4 text-(--lp-muted)" aria-hidden="true" />}
          />
        </div>
        <Badge variant="outline">{filteredSuppliers.length} suppliers</Badge>
      </div>

      <DataTable
        columns={columns}
        data={filteredSuppliers}
        isLoading={isLoading}
        pageSize={20}
        emptyTitle={searchQuery ? "No matching suppliers" : "No suppliers yet"}
        emptyDescription="Suppliers are added when you receive or restock items, or you can add one here."
        emptyIcon={<Truck className="size-7 text-(--lp-mint)" aria-hidden="true" />}
      />

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing === "new" ? "Add supplier" : "Edit supplier"}</DialogTitle>
            <DialogDescription>
              {editing === "new"
                ? "Add a supplier so it can be picked when stock is received."
                : "Rename the supplier or update how to reach them."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label htmlFor={nameInputId} className="mb-1 block text-sm font-medium text-(--lp-ink)">
                Name *
              </label>
              <Input
                id={nameInputId}
                placeholder="e.g. Accra Wholesale Ltd"
                value={draft.name}
                onChange={(e) => setDraft((prev) => ({ ...prev, name: e.target.value }))}
                maxLength={150}
                required
              />
              {draftDuplicate && (
                <p className="mt-1 text-sm text-(--lp-muted)">
                  {editing === "new"
                    ? `“${draftDuplicate.name}” already exists and will be used.`
                    : `“${draftDuplicate.name}” already uses this name. Merge the two instead.`}
                </p>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor={phoneInputId} className="mb-1 block text-sm font-medium text-(--lp-ink)">
                  Phone (optional)
                </label>
                <Input
                  id={phoneInputId}
                  type="tel"
                  inputMode="tel"
                  placeholder="024 000 0000"
                  value={draft.phone}
                  onChange={(e) => setDraft((prev) => ({ ...prev, phone: e.target.value }))}
                  maxLength={32}
                />
              </div>
              <div>
                <label htmlFor={emailInputId} className="mb-1 block text-sm font-medium text-(--lp-ink)">
                  Email (optional)
                </label>
                <Input
                  id={emailInputId}
                  type="email"
                  placeholder="orders@supplier.com"
                  value={draft.email}
                  onChange={(e) => setDraft((prev) => ({ ...prev, email: e.target.value }))}
                />
              </div>
            </div>

            <div>
              <label htmlFor={notesInputId} className="mb-1 block text-sm font-medium text-(--lp-ink)">
                Notes (optional)
              </label>
              <Input
                id={notesInputId}
                placeholder="e.g. Delivers on Tuesdays"
                value={draft.notes}
                onChange={(e) => setDraft((prev) => ({ ...prev, notes: e.target.value }))}
                maxLength={1000}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" size="sm" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="dark"
                size="sm"
                disabled={isSaving || (editing !== "new" && draftDuplicate !== null)}
              >
                {isSaving ? "Saving…" : "Save"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={mergeSource !== null} onOpenChange={(open) => !open && setMergeSource(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Merge supplier</DialogTitle>
            <DialogDescription>
              {mergeSource
                ? `“${mergeSource.name}” will be folded into the supplier you pick. Its past receipts move with it, and typing its name later picks the merged supplier.`
                : null}
            </DialogDescription>
          </DialogHeader>

          <div>
            <label className="mb-1 block text-sm font-medium text-(--lp-ink)">Keep this supplier</label>
            <Select
              value={mergeTargetId}
              items={mergeTargets.map((s) => ({ value: s.id, label: s.name }))}
              onValueChange={(val) => setMergeTargetId(val ?? "")}
            >
              <SelectTrigger>
                <SelectValue placeholder="Choose a supplier">
                  {mergeTarget?.name || undefined}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {mergeTargets.map((supplier) => (
                  <SelectItem key={supplier.id} value={supplier.id}>
                    {supplier.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" size="sm" onClick={() => setMergeSource(null)}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="dark"
              size="sm"
              disabled={!mergeTargetId || isMerging}
              onClick={handleMerge}
            >
              {isMerging ? "Merging…" : "Merge"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
