import type { ReactNode } from "react";

export type SceneKind = "pharmacy" | "boutique" | "supermarket" | "seller";

interface Item {
  x: number;
  y: number;
  size: number;
  rotate: number;
  delay: number;
  node: ReactNode;
}

const GOLD = "var(--lp-ember)";
const GREEN = "var(--lp-green)";
const RED = "var(--lp-mint)";
const BLACK = "#141514";
const BONE = "#faf7f2";

function Capsule() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <rect x="6" y="32" width="88" height="36" rx="18" fill={BONE} />
      <rect x="50" y="32" width="44" height="36" rx="18" fill={RED} />
      <rect x="50" y="32" width="14" height="36" fill={RED} />
    </svg>
  );
}
function Cross() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path d="M38 8h24v30h30v24H62v30H38V62H8V38h30z" fill={BONE} />
    </svg>
  );
}
function Bottle() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <rect x="36" y="6" width="28" height="16" rx="4" fill={BLACK} />
      <rect x="26" y="22" width="48" height="72" rx="10" fill={GOLD} />
      <rect x="26" y="46" width="48" height="26" fill={BONE} />
    </svg>
  );
}
function ExpiryTag() {
  return (
    <svg viewBox="0 0 160 70" aria-hidden="true">
      <rect x="4" y="6" width="152" height="58" rx="14" fill={RED} />
      <circle cx="26" cy="35" r="7" fill={GREEN} />
      <text x="46" y="45" fontSize="30" fontWeight="600" fill={BONE} fontFamily="inherit">
        12 days
      </text>
    </svg>
  );
}
function Hanger() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" fill="none">
      <path
        d="M50 34c0-6 10-8 10-18a10 10 0 1 0-20 0"
        stroke={BONE}
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path d="M50 34 8 72h84z" stroke={BONE} strokeWidth="6" strokeLinejoin="round" />
    </svg>
  );
}
function Dress() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path d="M38 6h24l6 28 22 60H10l22-60z" fill={GOLD} />
      <rect x="32" y="34" width="36" height="10" fill={BLACK} />
    </svg>
  );
}
function PriceTag() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path d="M8 8h44l40 40-44 44L8 52z" fill={BONE} />
      <circle cx="26" cy="26" r="7" fill={RED} />
    </svg>
  );
}
function Basket() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path
        d="M28 40c0-20 44-20 44 0"
        stroke={BONE}
        strokeWidth="7"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M8 40h84l-10 50H18z" fill={GOLD} />
      <rect x="30" y="52" width="6" height="26" fill={BLACK} />
      <rect x="47" y="52" width="6" height="26" fill={BLACK} />
      <rect x="64" y="52" width="6" height="26" fill={BLACK} />
    </svg>
  );
}
function Barcode() {
  return (
    <svg viewBox="0 0 120 80" aria-hidden="true">
      <rect width="120" height="80" rx="10" fill={BONE} />
      {[10, 18, 24, 34, 40, 52, 58, 68, 76, 88, 94, 104].map((x, i) => (
        <rect key={x} x={x} y="14" width={i % 3 === 0 ? 6 : 3} height="52" fill={BLACK} />
      ))}
    </svg>
  );
}
function Bag() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path
        d="M32 34c0-24 36-24 36 0"
        stroke={BLACK}
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
      />
      <rect x="12" y="34" width="76" height="60" rx="8" fill={RED} />
    </svg>
  );
}
function Phone() {
  return (
    <svg viewBox="0 0 70 120" aria-hidden="true">
      <rect x="4" y="4" width="62" height="112" rx="14" fill={BLACK} />
      <rect x="11" y="16" width="48" height="88" rx="6" fill={BONE} />
      <rect x="17" y="24" width="36" height="14" rx="4" fill={GREEN} />
      <rect x="17" y="46" width="24" height="6" rx="3" fill={BLACK} />
      <rect x="17" y="58" width="30" height="6" rx="3" fill={BLACK} />
      <rect x="17" y="82" width="36" height="14" rx="7" fill={RED} />
    </svg>
  );
}
function Qr() {
  const cells = [
    [0, 0], [1, 0], [2, 0], [4, 0], [6, 0], [0, 1], [2, 1], [5, 1], [6, 1],
    [0, 2], [1, 2], [2, 2], [3, 2], [6, 2], [1, 4], [3, 4], [4, 4], [0, 5],
    [2, 5], [5, 5], [6, 5], [4, 6], [6, 6], [0, 6], [2, 6],
  ];
  return (
    <svg viewBox="0 0 84 84" aria-hidden="true">
      <rect width="84" height="84" rx="10" fill={BONE} />
      {cells.map(([cx, cy]) => (
        <rect key={`${cx}-${cy}`} x={7 + cx * 10} y={7 + cy * 10} width="9" height="9" fill={BLACK} />
      ))}
    </svg>
  );
}
function Coin() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="46" fill={GOLD} />
      <circle cx="50" cy="50" r="34" fill="none" stroke={BLACK} strokeWidth="4" />
      <text x="50" y="62" fontSize="38" fontWeight="600" textAnchor="middle" fill={BLACK} fontFamily="inherit">
        ₵
      </text>
    </svg>
  );
}

export const SCENES: Record<
  SceneKind,
  { bg: string; ink: string; items: Item[] }
> = {
  pharmacy: {
    bg: "var(--lp-green)",
    ink: "var(--lp-green-ink)",
    items: [
      { x: 8, y: 10, size: 26, rotate: -12, delay: 0, node: <Capsule /> },
      { x: 58, y: 6, size: 30, rotate: 8, delay: 1, node: <Cross /> },
      { x: 62, y: 40, size: 24, rotate: -6, delay: 2, node: <Bottle /> },
      { x: 12, y: 44, size: 38, rotate: 4, delay: 3, node: <ExpiryTag /> },
      { x: 22, y: 70, size: 24, rotate: 16, delay: 4, node: <Capsule /> },
      { x: 66, y: 72, size: 20, rotate: -10, delay: 5, node: <Coin /> },
    ],
  },
  boutique: {
    bg: "var(--lp-mint)",
    ink: "var(--lp-mint-ink)",
    items: [
      { x: 10, y: 8, size: 28, rotate: -6, delay: 0, node: <Hanger /> },
      { x: 56, y: 12, size: 28, rotate: 6, delay: 1, node: <Dress /> },
      { x: 14, y: 46, size: 26, rotate: -14, delay: 2, node: <PriceTag /> },
      { x: 58, y: 52, size: 36, rotate: 4, delay: 3, node: <Barcode /> },
      { x: 30, y: 74, size: 20, rotate: 10, delay: 4, node: <Coin /> },
    ],
  },
  supermarket: {
    bg: "#141514",
    ink: "#faf7f2",
    items: [
      { x: 8, y: 12, size: 30, rotate: -6, delay: 0, node: <Basket /> },
      { x: 56, y: 8, size: 38, rotate: 5, delay: 1, node: <Barcode /> },
      { x: 12, y: 54, size: 26, rotate: 8, delay: 2, node: <Bag /> },
      { x: 52, y: 52, size: 26, rotate: -8, delay: 3, node: <Bottle /> },
      { x: 74, y: 76, size: 18, rotate: 12, delay: 4, node: <Coin /> },
    ],
  },
  seller: {
    bg: "var(--lp-ember)",
    ink: "var(--lp-ember-ink)",
    items: [
      { x: 10, y: 10, size: 24, rotate: -8, delay: 0, node: <Phone /> },
      { x: 52, y: 10, size: 30, rotate: 6, delay: 1, node: <Qr /> },
      { x: 56, y: 50, size: 22, rotate: -10, delay: 2, node: <Coin /> },
      { x: 14, y: 62, size: 26, rotate: 10, delay: 3, node: <PriceTag /> },
      { x: 62, y: 74, size: 22, rotate: 4, delay: 4, node: <Bag /> },
    ],
  },
};

export function ShopScene({ kind }: { kind: SceneKind }) {
  const scene = SCENES[kind];
  return (
    <div
      data-ui
      className="lp-scene lp-loop relative aspect-square w-full overflow-hidden rounded-[1.25rem] lg:aspect-auto lg:h-[min(70vh,40rem)]"
      style={{ background: scene.bg, color: scene.ink }}
      aria-hidden="true"
    >
      {scene.items.map((item, i) => (
        <div
          key={i}
          className="lp-scene-item absolute"
          style={{
            left: `${item.x}%`,
            top: `${item.y}%`,
            width: `${item.size}%`,
            ["--r" as string]: `${item.rotate}deg`,
            ["--d" as string]: `${item.delay * 90}ms`,
          }}
        >
          <div className="lp-bob" style={{ ["--b" as string]: `${item.delay * -0.9}s` }}>
            {item.node}
          </div>
        </div>
      ))}
    </div>
  );
}
