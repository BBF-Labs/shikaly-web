import { cn } from "@/lib/utils";

const TEETH = [0, 1, 2, 3, 4, 5, 6, 7, 8];

export interface CowrieProps {
  className?: string;
  fill?: string;
  slit?: string;
}

export function Cowrie({
  className,
  fill = "currentColor",
  slit = "var(--lp-bg)",
}: CowrieProps) {
  return (
    <svg
      viewBox="0 0 200 300"
      aria-hidden="true"
      className={cn("block", className)}
    >
      <ellipse cx="100" cy="150" rx="100" ry="150" fill={fill} />
      <path
        d="M100 38C91 110 91 190 100 262C109 190 109 110 100 38Z"
        fill={slit}
      />
      {TEETH.map((i) => (
        <g key={i} fill={slit}>
          <rect x="70" y={66 + i * 21} width="22" height="5" rx="2.5" />
          <rect x="108" y={66 + i * 21} width="22" height="5" rx="2.5" />
        </g>
      ))}
    </svg>
  );
}
