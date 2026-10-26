import type { ReactNode } from "react";

export interface ProseProps {
  children: ReactNode;
  className?: string;
}

export function Prose({ children, className = "" }: ProseProps) {
  return (
    <div
      className={`lp-prose mx-auto w-full max-w-[46rem] px-5 py-14 text-[18px] leading-relaxed lg:py-20 ${className}`}
    >
      {children}
    </div>
  );
}
