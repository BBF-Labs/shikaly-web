"use client";

import { useState } from "react";

import { getDicebearAvatar } from "@/lib";
import { cn, initialsFromName } from "@/lib/utils";

export interface UserAvatarProps {
  name: string;
  seed?: string;
  size?: number;
  className?: string;
}

/**
 * User avatar rendering a deterministic Dicebear Lorelei avatar,
 * with graceful fallback to user initials.
 */
export function UserAvatar({ name, seed, size = 36, className }: UserAvatarProps) {
  const [error, setError] = useState(false);
  const initials = initialsFromName(name) || "?";
  const avatarUrl = getDicebearAvatar(seed || name);

  return (
    <span
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-(--lp-raise) text-(--lp-ink) font-semibold select-none",
        className,
      )}
      style={{ width: size, height: size, fontSize: Math.max(10, Math.floor(size * 0.38)) }}
    >
      {!error ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={avatarUrl}
          alt={name}
          width={size}
          height={size}
          className="size-full object-cover"
          onError={() => setError(true)}
          loading="lazy"
        />
      ) : (
        <span>{initials}</span>
      )}
    </span>
  );
}
