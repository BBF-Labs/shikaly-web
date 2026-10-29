import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { IProductOption, TVariantOptionValues } from "@/interface";
import { buildCombinations, combinationKey, combinationLabel, PRODUCT_EDITOR_LIMITS } from "@/lib";
import { cn } from "@/lib/utils";

export interface CombinationPickerProps {
  options: IProductOption[];
  selected: TVariantOptionValues[];
  savedKeys: Set<string> | null;
  disabled: boolean;
  onToggle: (targets: TVariantOptionValues[], ticked: boolean) => void;
}

export function CombinationPicker({ options, selected, savedKeys, disabled, onToggle }: CombinationPickerProps) {
  const all = buildCombinations(options);
  const ticked = new Set(selected.map((values) => combinationKey(values, options)));
  const isTicked = (values: TVariantOptionValues) => ticked.has(combinationKey(values, options));
  const added = savedKeys ? selected.filter((values) => !savedKeys.has(combinationKey(values, options))).length : 0;
  const removed = savedKeys ? all.filter((values) => savedKeys.has(combinationKey(values, options)) && !isTicked(values)).length : 0;
  const overLimit = selected.length > PRODUCT_EDITOR_LIMITS.MAX_VARIANTS;

  const toggleGroup = (group: TVariantOptionValues[]) => onToggle(group, !group.every(isTicked));

  const cellState = (values: TVariantOptionValues) => {
    const key = combinationKey(values, options);
    if (!savedKeys) return null;
    if (isTicked(values) && !savedKeys.has(key)) return "new";
    if (!isTicked(values) && savedKeys.has(key)) return "removed";
    return null;
  };

  const box = (values: TVariantOptionValues, label: string) => (
    <Checkbox
      checked={isTicked(values)}
      disabled={disabled}
      aria-label={label}
      className="size-5"
      onChange={(event) => onToggle([values], event.target.checked)}
    />
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <Badge variant={overLimit || selected.length === 0 ? "destructive" : "outline"}>
            {selected.length} of {all.length} sold
          </Badge>
          {added > 0 ? <Badge variant="forest">{added} new</Badge> : null}
          {removed > 0 ? <Badge variant="warning">{removed} to remove</Badge> : null}
        </div>
        {disabled ? null : (
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => onToggle(all, true)} disabled={selected.length === all.length}>
              Tick all
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => onToggle(all, false)} disabled={selected.length === 0}>
              Clear
            </Button>
          </div>
        )}
      </div>

      {options.length === 2 ? (
        <div className="overflow-x-auto rounded-2xl ring-1 ring-border">
          <Table>
            <TableCaption className="sr-only">
              {options[0].name} by {options[1].name}
            </TableCaption>
            <TableHeader>
              <TableRow className="bg-(--lp-raise,var(--bg-2))">
                <TableHead scope="col" className="px-3 py-2 text-left text-xs font-semibold text-stone dark:text-muted-foreground">
                  {options[0].name} / {options[1].name}
                </TableHead>
                {options[1].values.map((column) => (
                  <TableHead key={column} scope="col" className="px-1 py-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={disabled}
                      className="w-full font-semibold"
                      onClick={() => toggleGroup(all.filter((values) => values[options[1].name] === column))}
                      aria-label={`Tick or clear every ${column}`}
                    >
                      {column}
                    </Button>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {options[0].values.map((row) => (
                <TableRow key={row} className="border-t border-border">
                  <TableHead scope="row" className="px-1 py-1 text-left">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={disabled}
                      className="font-semibold"
                      onClick={() => toggleGroup(all.filter((values) => values[options[0].name] === row))}
                      aria-label={`Tick or clear every ${row}`}
                    >
                      {row}
                    </Button>
                  </TableHead>
                  {options[1].values.map((column) => {
                    const values = { [options[0].name]: row, [options[1].name]: column };
                    const state = cellState(values);
                    return (
                      <TableCell
                        key={column}
                        className={cn(
                          "px-3 py-2 text-center transition-colors duration-150",
                          state === "new" && "bg-(--lp-mint,var(--mint))/40",
                          state === "removed" && "bg-warning/15",
                        )}
                      >
                        <label className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center">
                          {box(values, combinationLabel(values, options))}
                        </label>
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <ul className="grid max-h-96 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3" aria-label="Combinations">
          {all.map((values) => {
            const label = combinationLabel(values, options);
            const state = cellState(values);
            return (
              <li key={combinationKey(values, options)}>
                <label
                  className={cn(
                    "flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium ring-1 ring-border transition-colors duration-150 hover:bg-muted/40",
                    state === "new" && "bg-(--lp-mint,var(--mint))/40",
                    state === "removed" && "bg-warning/15",
                  )}
                >
                  {box(values, label)}
                  <span className="min-w-0 break-words">{label}</span>
                  {state === "removed" ? <span className="ml-auto text-xs text-stone dark:text-muted-foreground">Removed on save</span> : null}
                </label>
              </li>
            );
          })}
        </ul>
      )}

      {selected.length === 0 ? (
        <p role="alert" className="text-sm font-medium text-destructive">
          Tick at least one combination you sell.
        </p>
      ) : null}
      {overLimit ? (
        <p role="alert" className="text-sm font-medium text-destructive">
          A product can have at most {PRODUCT_EDITOR_LIMITS.MAX_VARIANTS} variants. Untick some combinations.
        </p>
      ) : null}
      {removed > 0 ? (
        <p className="text-sm text-stone dark:text-muted-foreground">
          Unticked combinations stop selling when you save. Their sales history stays, and ticking them again brings them back. One that still has stock cannot be removed.
        </p>
      ) : null}
    </div>
  );
}
