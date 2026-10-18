"use client";

import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ChevronUp,
  Inbox,
} from "lucide-react";
import * as React from "react";
import { useState, useMemo } from "react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

export interface ColumnDef<T> {
  id?: string;
  header: React.ReactNode;
  accessorKey?: keyof T;
  cell?: (info: { row: T; index: number }) => React.ReactNode;
  className?: string;
  headerClassName?: string;
  sortable?: boolean;
}

export interface DataTableProps<T> {
  columns: ColumnDef<T>[];
  data: T[];
  isLoading?: boolean;
  loadingRowsCount?: number;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: React.ReactNode;
  emptyAction?: React.ReactNode;
  emptyVariant?: "inline" | "standalone";

  // Pagination controls
  showPagination?: boolean;
  pageSize?: number;
  pageSizeOptions?: number[];

  // Server-side / Controlled pagination
  currentPage?: number;
  totalItems?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;

  // Interactivity
  onRowClick?: (row: T, index: number) => void;
  rowClassName?: (row: T, index: number) => string;
  className?: string;
}

type SortDirection = "asc" | "desc" | null;

export function DataTable<T extends Record<string, any>>({
  columns,
  data,
  isLoading = false,
  loadingRowsCount = 5,
  emptyTitle = "No records found",
  emptyDescription = "There are no entries matching your current view or filter criteria.",
  emptyIcon,
  emptyAction,
  emptyVariant = "inline",

  showPagination = true,
  pageSize: initialPageSize = 10,
  pageSizeOptions = [10, 25, 50, 100],

  currentPage: controlledPage,
  totalItems: controlledTotalItems,
  onPageChange,
  onPageSizeChange,

  onRowClick,
  rowClassName,
  className,
}: DataTableProps<T>) {
  // Client-side pagination state (used when not controlled externally)
  const isControlledPagination = controlledPage !== undefined && onPageChange !== undefined;
  const [internalPage, setInternalPage] = useState(1);
  const [internalPageSize, setInternalPageSize] = useState(initialPageSize);

  const activePage = isControlledPagination ? controlledPage : internalPage;
  const activePageSize = isControlledPagination ? initialPageSize : internalPageSize;

  // Sorting state
  const [sortKey, setSortKey] = useState<keyof T | string | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);

  const handleHeaderClick = (column: ColumnDef<T>) => {
    if (!column.sortable) return;
    const key = (column.accessorKey || column.id) as keyof T;
    if (!key) return;

    if (sortKey === key) {
      if (sortDirection === "asc") {
        setSortDirection("desc");
      } else if (sortDirection === "desc") {
        setSortKey(null);
        setSortDirection(null);
      } else {
        setSortDirection("asc");
      }
    } else {
      setSortKey(key);
      setSortDirection("asc");
    }
  };

  // Client-side sorted and sliced data
  const processedData = useMemo(() => {
    if (isControlledPagination) {
      return data;
    }

    const items = [...data];

    // Client-side sort
    if (sortKey && sortDirection) {
      items.sort((a, b) => {
        const aVal = a[sortKey as keyof T];
        const bVal = b[sortKey as keyof T];

        if (aVal === bVal) return 0;
        if (aVal === null || aVal === undefined) return 1;
        if (bVal === null || bVal === undefined) return -1;

        if (typeof aVal === "number" && typeof bVal === "number") {
          return sortDirection === "asc" ? aVal - bVal : bVal - aVal;
        }

        const aStr = String(aVal).toLowerCase();
        const bStr = String(bVal).toLowerCase();
        return sortDirection === "asc" ? aStr.localeCompare(bStr) : bStr.localeCompare(aStr);
      });
    }

    return items;
  }, [data, isControlledPagination, sortKey, sortDirection]);

  const totalItemsCount = controlledTotalItems !== undefined ? controlledTotalItems : processedData.length;
  const totalPages = Math.max(1, Math.ceil(totalItemsCount / activePageSize));

  const paginatedData = useMemo(() => {
    if (isControlledPagination || !showPagination) {
      return processedData;
    }
    const startIndex = (activePage - 1) * activePageSize;
    return processedData.slice(startIndex, startIndex + activePageSize);
  }, [processedData, isControlledPagination, showPagination, activePage, activePageSize]);

  const handlePageChange = (newPage: number) => {
    const validPage = Math.max(1, Math.min(newPage, totalPages));
    if (isControlledPagination) {
      onPageChange(validPage);
    } else {
      setInternalPage(validPage);
    }
  };

  const handlePageSizeChange = (newSize: number) => {
    if (onPageSizeChange) {
      onPageSizeChange(newSize);
    } else {
      setInternalPageSize(newSize);
      setInternalPage(1);
    }
  };

  const startEntry = totalItemsCount === 0 ? 0 : (activePage - 1) * activePageSize + 1;
  const endEntry = Math.min(activePage * activePageSize, totalItemsCount);

  // Generate visible pagination numbers with ellipses
  const pageNumbers = useMemo(() => {
    const pages: (number | "ellipsis")[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);
      if (activePage > 3) {
        pages.push("ellipsis");
      }

      const start = Math.max(2, activePage - 1);
      const end = Math.min(totalPages - 1, activePage + 1);

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      if (activePage < totalPages - 2) {
        pages.push("ellipsis");
      }
      pages.push(totalPages);
    }
    return pages;
  }, [activePage, totalPages]);

  if (emptyVariant === "standalone" && !isLoading && totalItemsCount === 0) {
    return (
      <section
        className={cn(
          "flex flex-col items-center justify-center rounded-[1.375rem] border border-dashed border-stone/25 bg-white p-12 text-center dark:border-border dark:bg-card",
          className,
        )}
      >
        <div className="mb-3 grid size-16 shrink-0 aspect-square place-items-center rounded-[12px] bg-forest text-mint shadow-[4px_4px_0_var(--color-ember)] [&_svg]:size-7 [&_svg]:aspect-square [&_svg]:shrink-0">
          {emptyIcon || <Inbox className="size-7 text-mint" aria-hidden="true" />}
        </div>
        <h3 className="mt-2 mb-1 font-heading text-xl font-bold tracking-tight text-charcoal sm:text-2xl dark:text-foreground">
          {emptyTitle}
        </h3>
        <p className="mb-4 max-w-md text-sm text-stone dark:text-muted-foreground">
          {emptyDescription}
        </p>
        {emptyAction && <div className="mt-2">{emptyAction}</div>}
      </section>
    );
  }

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {/* Standalone Table Container matching ui.md §7 standards */}
      <div className="overflow-x-auto rounded-[1.25rem] border border-stone/20 bg-white dark:border-border dark:bg-card">
        <Table>
          <TableHeader className="bg-stone-50/50 dark:bg-muted/30">
            <TableRow>
              {columns.map((column, index) => {
                const colKey = (column.accessorKey || column.id || String(index)) as string;
                const isSorted = sortKey === colKey;

                return (
                  <TableHead
                    key={colKey}
                    className={cn(
                      column.sortable && "cursor-pointer select-none hover:text-foreground",
                      column.headerClassName,
                    )}
                    onClick={() => handleHeaderClick(column)}
                  >
                    <div className="flex items-center gap-1.5">
                      <span>{column.header}</span>
                      {column.sortable && (
                        <span className="text-muted-foreground/60 transition-colors">
                          {isSorted && sortDirection === "asc" ? (
                            <ChevronUp className="size-3.5 text-forest dark:text-mint" aria-hidden="true" />
                          ) : isSorted && sortDirection === "desc" ? (
                            <ChevronDown className="size-3.5 text-forest dark:text-mint" aria-hidden="true" />
                          ) : (
                            <div className="flex flex-col -space-y-1">
                              <ChevronUp className="size-2.5 opacity-40" aria-hidden="true" />
                              <ChevronDown className="size-2.5 opacity-40" aria-hidden="true" />
                            </div>
                          )}
                        </span>
                      )}
                    </div>
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>

          <TableBody>
            {isLoading ? (
              Array.from({ length: loadingRowsCount }).map((_, rowIndex) => (
                <TableRow key={rowIndex}>
                  {columns.map((col, colIndex) => (
                    <TableCell key={col.id || String(colIndex)} className={col.className}>
                      <Skeleton className="h-4 w-full max-w-[85%]" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : paginatedData.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="py-12 text-center text-stone dark:text-muted-foreground"
                >
                  <div className="flex flex-col items-center justify-center text-center">
                    <div className="mb-3 grid size-16 shrink-0 aspect-square place-items-center rounded-[12px] bg-forest text-mint shadow-[4px_4px_0_var(--color-ember)] [&_svg]:size-7 [&_svg]:aspect-square [&_svg]:shrink-0">
                      {emptyIcon || <Inbox className="size-7 text-mint" aria-hidden="true" />}
                    </div>
                    <h3 className="mt-2 mb-1 font-heading text-xl font-bold tracking-tight text-charcoal dark:text-foreground">
                      {emptyTitle}
                    </h3>
                    <p className="mb-4 max-w-md text-sm text-stone dark:text-muted-foreground">
                      {emptyDescription}
                    </p>
                    {emptyAction && <div className="mt-2">{emptyAction}</div>}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              paginatedData.map((row, rowIndex) => (
                <TableRow
                  key={row.id || rowIndex}
                  className={cn(
                    "transition-colors hover:bg-muted/40",
                    onRowClick && "cursor-pointer",
                    rowClassName?.(row, rowIndex),
                  )}
                  onClick={() => onRowClick?.(row, rowIndex)}
                >
                  {columns.map((column, colIndex) => {
                    const colKey = (column.accessorKey || column.id || String(colIndex)) as string;
                    let cellContent: React.ReactNode;

                    if (column.cell) {
                      cellContent = column.cell({ row, index: rowIndex });
                    } else if (column.accessorKey) {
                      const rawValue = row[column.accessorKey];
                      cellContent = rawValue !== null && rawValue !== undefined ? String(rawValue) : "—";
                    } else {
                      cellContent = "—";
                    }

                    return (
                      <TableCell key={colKey} className={column.className}>
                        {cellContent}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Footer - All pagination controls grouped on the right */}
      {showPagination && !isLoading && totalItemsCount > 0 && (
        <div className="flex flex-col gap-3 px-1 sm:flex-row sm:items-center sm:justify-between text-xs text-stone dark:text-muted-foreground">
          {/* Entries summary on the left */}
          <div>
            Showing <span className="font-semibold text-foreground">{startEntry}</span> to{" "}
            <span className="font-semibold text-foreground">{endEntry}</span> of{" "}
            <span className="font-semibold text-foreground">{totalItemsCount}</span> entries
          </div>

          {/* Pagination controls on the right */}
          <div className="flex flex-wrap items-center gap-3 sm:ml-auto justify-end">
            {pageSizeOptions.length > 1 && (
              <div className="flex items-center gap-1.5">
                <span className="hidden sm:inline">Rows per page:</span>
                <Select
                  value={String(activePageSize)}
                  onValueChange={(val) => handlePageSizeChange(Number(val) || 10)}
                >
                  <SelectTrigger size="sm" className="h-8 w-18 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {pageSizeOptions.map((opt) => (
                      <SelectItem key={opt} value={String(opt)}>
                        {opt}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Page navigation buttons */}
            {totalPages > 1 && (
              <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="size-8 p-0"
                disabled={activePage <= 1}
                onClick={() => handlePageChange(1)}
                aria-label="First page"
              >
                <ChevronsLeft className="size-3.5" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="size-8 p-0"
                disabled={activePage <= 1}
                onClick={() => handlePageChange(activePage - 1)}
                aria-label="Previous page"
              >
                <ChevronLeft className="size-3.5" aria-hidden="true" />
              </Button>

              <div className="hidden sm:flex items-center gap-1">
                {pageNumbers.map((page, index) =>
                  page === "ellipsis" ? (
                    <span key={`ellipsis-${index}`} className="flex size-8 items-center justify-center text-muted-foreground">
                      …
                    </span>
                  ) : (
                    <Button
                      key={page}
                      type="button"
                      variant={page === activePage ? "forest" : "outline"}
                      size="sm"
                      className={cn(
                        "size-8 p-0 font-medium",
                        page === activePage && "font-bold shadow-none",
                      )}
                      onClick={() => handlePageChange(page)}
                    >
                      {page}
                    </Button>
                  ),
                )}
              </div>

              <span className="sm:hidden px-2 font-medium">
                Page {activePage} of {totalPages}
              </span>

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="size-8 p-0"
                disabled={activePage >= totalPages}
                onClick={() => handlePageChange(activePage + 1)}
                aria-label="Next page"
              >
                <ChevronRight className="size-3.5" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="size-8 p-0"
                disabled={activePage >= totalPages}
                onClick={() => handlePageChange(totalPages)}
                aria-label="Last page"
              >
                <ChevronsRight className="size-3.5" aria-hidden="true" />
              </Button>
            </div>
          )}
          </div>
        </div>
      )}
    </div>
  );
}
