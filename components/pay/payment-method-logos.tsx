import Image from "next/image";

function Chip({ bg, src, alt }: { bg?: string; src: string; alt: string }) {
  return (
    <span className="flex h-6 w-9 shrink-0 items-center justify-center rounded-[6px] p-0.5 ring-1 ring-border" style={bg ? { backgroundColor: bg } : undefined}>
      <Image src={src} alt={alt} width={32} height={18} className="h-full w-full object-contain" unoptimized />
    </span>
  );
}

export function CardSchemeLogos() {
  return (
    <span className="flex items-center gap-1">
      <Chip bg="#ffffff" src="/assets/payment-methods/visa.svg" alt="Visa" />
      <Chip bg="#ffffff" src="/assets/payment-methods/mastercard.svg" alt="Mastercard" />
    </span>
  );
}

export function MobileMoneyNetworkLogos() {
  return (
    <span className="flex items-center gap-1">
      <Chip bg="#FFCB05" src="/assets/payment-methods/mtn.svg" alt="MTN MoMo" />
      <Chip src="/assets/payment-methods/telecel.svg" alt="Telecel Cash" />
      <Chip bg="#ffffff" src="/assets/payment-methods/at.svg" alt="AT Money" />
    </span>
  );
}
