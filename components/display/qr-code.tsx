"use client";

import QRCode from "qrcode";
import { useEffect, useState } from "react";

export function QrCode({ value, size = 280, label }: { value: string; size?: number; label: string }) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void QRCode.toDataURL(value, { width: size, margin: 1, color: { dark: "#0B3D26", light: "#FFFFFF" } }).then((url) => {
      if (active) setSrc(url);
    });
    return () => {
      active = false;
    };
  }, [value, size]);

  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} width={size} height={size} alt={label} className="rounded-[12px] border-[1.5px] border-border bg-white p-2" />
  ) : (
    <div style={{ width: size, height: size }} className="rounded-[12px] bg-sand/60" aria-hidden="true" />
  );
}
