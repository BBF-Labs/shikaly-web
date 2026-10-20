import type { ITaxCode } from "@/interface";

export function activeTaxCodes(codes: ITaxCode[], today: string = new Date().toISOString().slice(0, 10)): ITaxCode[] {
  return codes.filter(
    (code) => (!code.effective_from || code.effective_from <= today) && (!code.effective_to || code.effective_to >= today),
  );
}

export function sumTaxBps(codes: ITaxCode[], today?: string): number {
  return activeTaxCodes(codes, today).reduce((sum, code) => sum + code.rate_bp, 0);
}

export function summarizeTaxCodes(codes: ITaxCode[], today?: string): string {
  return activeTaxCodes(codes, today)
    .map((code) => {
      const percent = code.rate_bp / 100;
      return `${code.name} ${Number.isInteger(percent) ? percent : percent.toFixed(2).replace(/0$/, "")}%`;
    })
    .join(" · ");
}
