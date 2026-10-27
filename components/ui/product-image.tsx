"use client";

import { Package } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import { cn } from "@/lib/utils";

export interface ProductImageProps {
  src: string | null | undefined;
  /** Empty for a picture that sits beside the product's name and adds nothing for a screen reader. */
  alt?: string;
  className?: string;
  sizes?: string;
}

/**
 * A product or variant photo that fills its box, with a neutral tile when there is no photo or it
 * fails to load. Size it from outside with `className` (e.g. `size-12 rounded-xl`).
 */
export function ProductImage({ src, alt = "", className, sizes = "96px" }: ProductImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showPhoto = !!src && failedSrc !== src;

  return (
    <div className={cn("relative grid shrink-0 place-items-center overflow-hidden bg-(--lp-raise) text-(--lp-muted)", className)}>
      {showPhoto ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          unoptimized
          onError={() => setFailedSrc(src)}
          className="object-cover"
        />
      ) : (
        <Package className="size-1/3 min-h-4 min-w-4" aria-hidden="true" />
      )}
    </div>
  );
}
