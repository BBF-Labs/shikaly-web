import * as React from "react";
import { cn } from "@/lib/utils";

export interface CountryFlagProps extends React.HTMLAttributes<HTMLDivElement> {
  code: string;
  size?: number | string;
}

export function CountryFlag({
  code,
  className,
  ...props
}: CountryFlagProps) {
  const normalized = code.toUpperCase();
  const id = React.useId().replace(/:/g, "");
  const clipId = `flag-clip-${id}`;

  const renderFlag = () => {
    switch (normalized) {
      case "US":
        return (
          <svg
            viewBox="0 0 64 64"
            className="size-full"
            aria-hidden="true"
          >
            <clipPath id={clipId}>
              <circle cx="32" cy="32" r="32" />
            </clipPath>
            <g clipPath={`url(#${clipId})`}>
              {/* White background */}
              <rect width="64" height="64" fill="#FFFFFF" />
              {/* 7 Red stripes */}
              <rect y="0" width="64" height="4.92" fill="#B22234" />
              <rect y="9.84" width="64" height="4.92" fill="#B22234" />
              <rect y="19.68" width="64" height="4.92" fill="#B22234" />
              <rect y="29.52" width="64" height="4.92" fill="#B22234" />
              <rect y="39.36" width="64" height="4.92" fill="#B22234" />
              <rect y="49.2" width="64" height="4.92" fill="#B22234" />
              <rect y="59.08" width="64" height="4.92" fill="#B22234" />
              {/* Blue canton */}
              <rect width="32" height="34.46" fill="#3C3B6E" />
              {/* Stars Grid */}
              <g fill="#FFFFFF">
                <circle cx="6" cy="6" r="1.5" />
                <circle cx="13" cy="6" r="1.5" />
                <circle cx="20" cy="6" r="1.5" />
                <circle cx="27" cy="6" r="1.5" />
                <circle cx="9.5" cy="11.5" r="1.5" />
                <circle cx="16.5" cy="11.5" r="1.5" />
                <circle cx="23.5" cy="11.5" r="1.5" />
                <circle cx="6" cy="17" r="1.5" />
                <circle cx="13" cy="17" r="1.5" />
                <circle cx="20" cy="17" r="1.5" />
                <circle cx="27" cy="17" r="1.5" />
                <circle cx="9.5" cy="22.5" r="1.5" />
                <circle cx="16.5" cy="22.5" r="1.5" />
                <circle cx="23.5" cy="22.5" r="1.5" />
                <circle cx="6" cy="28" r="1.5" />
                <circle cx="13" cy="28" r="1.5" />
                <circle cx="20" cy="28" r="1.5" />
                <circle cx="27" cy="28" r="1.5" />
              </g>
            </g>
          </svg>
        );

      case "GH":
        return (
          <svg
            viewBox="0 0 64 64"
            className="size-full"
            aria-hidden="true"
          >
            <clipPath id={clipId}>
              <circle cx="32" cy="32" r="32" />
            </clipPath>
            <g clipPath={`url(#${clipId})`}>
              <rect y="0" width="64" height="21.33" fill="#CE1126" />
              <rect y="21.33" width="64" height="21.34" fill="#FCD116" />
              <rect y="42.67" width="64" height="21.33" fill="#006B3F" />
              {/* Black star in center */}
              <polygon
                points="32,23 34.8,30 42.5,30 36.3,34.5 38.6,42 32,37.3 25.4,42 27.7,34.5 21.5,30 29.2,30"
                fill="#000000"
              />
            </g>
          </svg>
        );

      case "NG":
        return (
          <svg
            viewBox="0 0 64 64"
            className="size-full"
            aria-hidden="true"
          >
            <clipPath id={clipId}>
              <circle cx="32" cy="32" r="32" />
            </clipPath>
            <g clipPath={`url(#${clipId})`}>
              <rect x="0" width="21.33" height="64" fill="#008751" />
              <rect x="21.33" width="21.34" height="64" fill="#FFFFFF" />
              <rect x="42.67" width="21.33" height="64" fill="#008751" />
            </g>
          </svg>
        );

      case "KE":
        return (
          <svg
            viewBox="0 0 64 64"
            className="size-full"
            aria-hidden="true"
          >
            <clipPath id={clipId}>
              <circle cx="32" cy="32" r="32" />
            </clipPath>
            <g clipPath={`url(#${clipId})`}>
              <rect y="0" width="64" height="18" fill="#000000" />
              <rect y="18" width="64" height="3" fill="#FFFFFF" />
              <rect y="21" width="64" height="22" fill="#BB0000" />
              <rect y="43" width="64" height="3" fill="#FFFFFF" />
              <rect y="46" width="64" height="18" fill="#006600" />
              {/* Maasai Shield */}
              <ellipse cx="32" cy="32" rx="6.5" ry="12" fill="#BB0000" stroke="#000000" strokeWidth="1.5" />
              <line x1="32" y1="18" x2="32" y2="46" stroke="#FFFFFF" strokeWidth="1.5" />
              <circle cx="32" cy="32" r="2.5" fill="#FFFFFF" />
            </g>
          </svg>
        );

      case "ZA":
        return (
          <svg
            viewBox="0 0 64 64"
            className="size-full"
            aria-hidden="true"
          >
            <clipPath id={clipId}>
              <circle cx="32" cy="32" r="32" />
            </clipPath>
            <g clipPath={`url(#${clipId})`}>
              <rect y="0" width="64" height="32" fill="#DE3831" />
              <rect y="32" width="64" height="32" fill="#002395" />
              {/* White Y boundary */}
              <polygon points="0,0 28,26 64,26 64,38 28,38 0,64 0,48 18,32 0,16" fill="#FFFFFF" />
              {/* Green Y */}
              <polygon points="0,4 25,28 64,28 64,36 25,36 0,60 0,51 16,32 0,13" fill="#007A4D" />
              {/* Gold border */}
              <polygon points="0,11 19,32 0,53" fill="#FFB612" />
              {/* Black triangle */}
              <polygon points="0,15 15,32 0,49" fill="#000000" />
            </g>
          </svg>
        );

      case "GB":
        return (
          <svg
            viewBox="0 0 64 64"
            className="size-full"
            aria-hidden="true"
          >
            <clipPath id={clipId}>
              <circle cx="32" cy="32" r="32" />
            </clipPath>
            <g clipPath={`url(#${clipId})`}>
              <rect width="64" height="64" fill="#012169" />
              {/* White Saltire */}
              <line x1="0" y1="0" x2="64" y2="64" stroke="#FFFFFF" strokeWidth="10" />
              <line x1="64" y1="0" x2="0" y2="64" stroke="#FFFFFF" strokeWidth="10" />
              {/* Red Saltire */}
              <line x1="0" y1="0" x2="64" y2="64" stroke="#C8102E" strokeWidth="5" />
              <line x1="64" y1="0" x2="0" y2="64" stroke="#C8102E" strokeWidth="5" />
              {/* White Cross */}
              <rect x="25" width="14" height="64" fill="#FFFFFF" />
              <rect y="25" width="64" height="14" fill="#FFFFFF" />
              {/* Red Cross */}
              <rect x="27.5" width="9" height="64" fill="#C8102E" />
              <rect y="27.5" width="64" height="9" fill="#C8102E" />
            </g>
          </svg>
        );

      default:
        return (
          <div className="size-full rounded-full bg-sand flex items-center justify-center text-[10px] font-bold text-ink">
            {code.slice(0, 2).toUpperCase()}
          </div>
        );
    }
  };

  return (
    <div
      className={cn(
        "relative inline-flex shrink-0 aspect-square rounded-full overflow-hidden ring-1 ring-black/10 dark:ring-white/20 select-none shadow-xs",
        className
      )}
      {...props}
    >
      {renderFlag()}
    </div>
  );
}
