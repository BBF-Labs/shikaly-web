"use client";

import { useState } from "react";

import { ProductImage } from "@/components/ui/product-image";
import { cn } from "@/lib/utils";

export interface MediaGalleryProps {
  images: string[];
  alt: string;
  className?: string;
  sizes?: string;
}

/**
 * A swipeable row of product photos. It is native horizontal scrolling with scroll-snap, so a swipe
 * moves the way the finger goes and momentum feels like the platform's own. Give it a `key` that
 * changes with the variant so a new choice starts on that variant's own photo.
 */
export function MediaGallery({ images, alt, className, sizes = "(min-width: 640px) 512px, 100vw" }: MediaGalleryProps) {
  const [index, setIndex] = useState(0);

  if (images.length <= 1) {
    return <ProductImage src={images[0] ?? null} alt={alt} className={cn("aspect-square w-full", className)} sizes={sizes} />;
  }

  return (
    <div className={cn("relative w-full overflow-hidden", className)} role="group" aria-roledescription="carousel" aria-label={`${alt} photos`}>
      <div
        className="flex aspect-square w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        onScroll={(event) => {
          const { scrollLeft, clientWidth } = event.currentTarget;
          if (clientWidth > 0) setIndex(Math.round(scrollLeft / clientWidth));
        }}
      >
        {images.map((src, position) => (
          <div key={src} className="h-full w-full shrink-0 snap-center snap-always" aria-roledescription="slide" aria-label={`${position + 1} of ${images.length}`}>
            <ProductImage src={src} alt={position === 0 ? alt : ""} className="size-full" sizes={sizes} />
          </div>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        Photo {index + 1} of {images.length}
      </p>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
        {images.map((src, position) => (
          <span key={src} className={cn("h-2 rounded-full bg-(--lp-bg) shadow-[0_0_0_1px_var(--lp-ink)] transition-[width,opacity] duration-200 motion-reduce:transition-none", position === index ? "w-5 opacity-100" : "w-2 opacity-60")} />
        ))}
      </div>
    </div>
  );
}
