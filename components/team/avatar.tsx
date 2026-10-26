"use client";

import { motion } from "framer-motion";

import type { IAvatar } from "@/lib/team";

const SKINS = ["#8d5524", "#c68642", "#e0ac69", "#f1c27d", "#5c3a21", "#3b2417"];
const HAIRS = ["#14110f", "#2d1b12", "#5a3523", "#14110f"];
type HairStyle = NonNullable<IAvatar["hair"]>;
const STYLES: HairStyle[] = ["short", "afro", "bun", "curls", "long", "cap", "bald"];
const SHIRTS = ["#0f5132", "#f26b1d", "#1f1f1f", "#bfe3cc"];

function hash(text: string): number {
  let value = 0;
  for (let i = 0; i < text.length; i += 1) value = (value * 31 + text.charCodeAt(i)) >>> 0;
  return value;
}

export function avatarFor(name: string, given?: IAvatar): Required<Pick<IAvatar, "skin" | "hair" | "hairColor" | "shirt">> & { glasses: boolean } {
  const h = hash(name);
  return {
    skin: given?.skin ?? SKINS[h % SKINS.length],
    hair: given?.hair ?? STYLES[(h >> 3) % STYLES.length],
    hairColor: given?.hairColor ?? HAIRS[(h >> 5) % HAIRS.length],
    shirt: given?.shirt ?? SHIRTS[(h >> 7) % SHIRTS.length],
    glasses: given?.glasses ?? (h >> 9) % 3 === 0,
  };
}

function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amount));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amount));
  const b = Math.max(0, Math.min(255, (n & 255) + amount));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

function HairBack({ style, color }: { style: HairStyle; color: string }) {
  if (style === "afro") return <circle cx="100" cy="76" r="62" fill={color} />;
  if (style === "long") return <path d="M52 80 C46 130 52 160 60 168 L140 168 C148 160 154 130 148 80 Z" fill={color} />;
  if (style === "curls")
    return (
      <g fill={color}>
        {[56, 74, 92, 110, 128, 144].map((x, i) => (
          <circle key={x} cx={x} cy={i % 2 ? 50 : 56} r={18} />
        ))}
      </g>
    );
  return null;
}

function HairFront({ style, color }: { style: HairStyle; color: string }) {
  if (style === "bald") return null;
  if (style === "cap")
    return (
      <g>
        <path d="M54 82 C54 38 146 38 146 82 Z" fill="#f26b1d" />
        <path d="M44 84 C70 78 130 78 156 84 L156 92 C130 86 70 86 44 92 Z" fill="#c9500f" />
      </g>
    );
  return (
    <g fill={color}>
      <path d="M54 86 C50 40 150 40 146 86 C138 66 118 58 100 58 C82 58 62 66 54 86 Z" />
      {style === "bun" && <circle cx="100" cy="36" r="17" />}
    </g>
  );
}

export function Avatar({ name, avatar, className }: { name: string; avatar?: IAvatar; className?: string }) {
  const a = avatarFor(name, avatar);
  const skinDark = shade(a.skin, -28);
  return (
    <motion.svg
      viewBox="0 0 200 200"
      role="img"
      aria-label={`Avatar of ${name}`}
      className={className}
      initial={{ y: 16, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }}
      viewport={{ once: true, amount: 0.5 }}
      whileHover={{ rotate: -3, scale: 1.03 }}
      transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
    >
      <HairBack style={a.hair} color={a.hairColor} />
      <path d="M26 200 C26 152 66 142 100 142 C134 142 174 152 174 200 Z" fill={a.shirt} />
      <path d="M78 142 C86 158 114 158 122 142 C114 148 86 148 78 142 Z" fill="rgba(0,0,0,0.18)" />
      <rect x="86" y="118" width="28" height="30" rx="10" fill={skinDark} />
      <circle cx="55" cy="96" r="10" fill={a.skin} />
      <circle cx="145" cy="96" r="10" fill={a.skin} />
      <ellipse cx="100" cy="92" rx="45" ry="50" fill={a.skin} />
      <HairFront style={a.hair} color={a.hairColor} />
      <g className="lp-blink" fill="#1a1110">
        <ellipse cx="82" cy="96" rx="5" ry="6.5" />
        <ellipse cx="118" cy="96" rx="5" ry="6.5" />
      </g>
      <g stroke="#1a1110" strokeWidth="3.5" strokeLinecap="round" fill="none">
        <path d="M73 82 Q82 77 91 82" />
        <path d="M109 82 Q118 77 127 82" />
        <path d="M82 118 Q100 134 118 118" />
      </g>
      <path d="M96 104 Q100 112 104 104" stroke={skinDark} strokeWidth="3" strokeLinecap="round" fill="none" />
      <circle cx="70" cy="112" r="7" fill="#ff7a6b" opacity="0.28" />
      <circle cx="130" cy="112" r="7" fill="#ff7a6b" opacity="0.28" />
      {a.glasses && (
        <g stroke="#1a1110" strokeWidth="3.5" fill="rgba(255,255,255,0.18)">
          <circle cx="82" cy="96" r="14" />
          <circle cx="118" cy="96" r="14" />
          <path d="M96 96 H104" fill="none" />
        </g>
      )}
    </motion.svg>
  );
}
