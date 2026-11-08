"use client";

import type React from "react";
import { motion } from "framer-motion";
import {
  Activity,
  Building2,
  Fingerprint,
  Layers,
  Package,
  Settings2,
  UserPlus,
  Briefcase,
  Camera,
  ClipboardList,
  Handshake,
  Megaphone,
  Mic,
  Share2,
  Smile,
  Star,
  Target,
  TrendingUp,
  Video,
  Clock,
  GraduationCap,
  HeartHandshake,
  Code2,
  Coffee,
  PenTool,
  Headset,
  Mail,
  Phone,
  BadgePercent,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Coins,
  Calculator,
  Cookie,
  Download,
  Eye,
  FileText,
  Gauge,
  Heart,
  Info,
  KeyRound,
  Laptop,
  Lightbulb,
  ListChecks,
  Lock,
  MapPin,
  MessageCircle,
  Newspaper,
  PackageCheck,
  PenLine,
  Printer,
  Quote,
  ReceiptText,
  Rocket,
  Scale,
  ScanBarcode,
  Server,
  ShieldCheck,
  SlidersHorizontal,
  Sprout,
  Store,
  Tag,
  ToggleRight,
  Users,
  Wallet,
  Wifi,
  WifiOff,
  Zap,
  type LucideIcon,
} from "lucide-react";

import type { ChapterTone } from "./chapter-hero";

export type HeroSceneKey =
  | "pricing"
  | "about"
  | "download"
  | "releases"
  | "legal"
  | "blog"
  | "status"
  | "cookies"
  | "contact"
  | "team"
  | "careers"
  | "marketing"
  | "hr"
  | "creators"
  | "signin"
  | "signup"
  | "verify"
  | "setup"
  | "invite"
  | "portal";

const ICONS: Record<HeroSceneKey, LucideIcon[]> = {
  pricing: [BadgePercent, Coins, ReceiptText, Calculator, Wallet, Tag],
  about: [Store, Heart, Users, MapPin, Coins, Sprout],
  download: [Laptop, Download, Printer, ScanBarcode, WifiOff, Server],
  releases: [Rocket, ListChecks, Tag, CalendarCheck, PackageCheck, Zap],
  legal: [ShieldCheck, FileText, Lock, Scale, KeyRound, Eye],
  blog: [PenLine, BookOpen, Lightbulb, MessageCircle, Newspaper, Quote],
  status: [Activity, Server, CheckCircle2, Wifi, Gauge, Zap],
  signin: [KeyRound, Fingerprint, ShieldCheck, Laptop, Lock, Store],
  signup: [Store, Rocket, Users, Coins, Sprout, Heart],
  verify: [Mail, MessageCircle, ShieldCheck, Clock, CheckCircle2, Phone],
  setup: [Store, Package, ScanBarcode, Coins, Tag, Users],
  invite: [UserPlus, Mail, Handshake, Users, Heart, Smile],
  portal: [Building2, Store, MapPin, Briefcase, Layers, Settings2],
  marketing: [Megaphone, TrendingUp, PenLine, Target, MessageCircle, Camera],
  hr: [HeartHandshake, Users, ClipboardList, GraduationCap, Handshake, Smile],
  creators: [Video, Camera, Mic, Heart, Share2, Star],
  careers: [Briefcase, Users, Rocket, Code2, HeartHandshake, GraduationCap],
  team: [Users, Heart, Code2, PenTool, Coffee, MapPin],
  contact: [MessageCircle, Mail, Phone, MapPin, Clock, Headset],
  cookies: [Cookie, SlidersHorizontal, ShieldCheck, ToggleRight, Info, Lock],
};

const SLOTS = [
  { x: 6, y: 4, size: 36, rotate: -8 },
  { x: 54, y: 2, size: 30, rotate: 6 },
  { x: 28, y: 34, size: 38, rotate: 4 },
  { x: 68, y: 38, size: 28, rotate: -6 },
  { x: 4, y: 64, size: 28, rotate: 8 },
  { x: 48, y: 68, size: 32, rotate: -4 },
];

const CREAM = "bg-(--lp-bg) text-(--lp-ink)";
const DEEP = "bg-(--lp-black) text-(--lp-black-ink)";
const EMBER = "bg-(--lp-ember) text-(--lp-ember-ink)";
const GREEN = "bg-(--lp-green) text-(--lp-green-ink)";
const MINT = "bg-(--lp-mint) text-(--lp-mint-ink)";

const TONES: Record<ChapterTone, string[]> = {
  ember: [DEEP, CREAM, GREEN, MINT, DEEP, CREAM],
  green: [EMBER, CREAM, MINT, DEEP, EMBER, CREAM],
  mint: [DEEP, EMBER, CREAM, GREEN, DEEP, EMBER],
  black: [EMBER, MINT, CREAM, GREEN, EMBER, MINT],
};

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export function HeroScene({
  kind,
  tone,
  className,
}: {
  kind: HeroSceneKey;
  tone: ChapterTone;
  className?: string;
}) {
  const icons = ICONS[kind];
  const tones = TONES[tone];
  return (
    <div
      aria-hidden="true"
      className={
        className ??
        "pointer-events-none absolute top-0 right-0 h-[46%] w-full lg:inset-y-0 lg:h-full lg:w-[46%]"
      }
    >
      <div className="flex size-full flex-wrap content-start items-start justify-center gap-2 px-5 pt-6 lg:block lg:p-0">
        {SLOTS.map((slot, i) => {
          const Icon = icons[i];
          return (
            <motion.div
              key={i}
              className="size-12 shrink-0 lg:absolute lg:top-(--slot-y) lg:left-(--slot-x) lg:size-auto lg:w-(--slot-size)"
              style={
                {
                  "--slot-x": `${slot.x}%`,
                  "--slot-y": `${slot.y}%`,
                  "--slot-size": `${slot.size}%`,
                  aspectRatio: "1",
                  rotate: slot.rotate,
                } as unknown as React.CSSProperties
              }
              initial={{ opacity: 0, scale: 0.85, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{
                duration: 0.5,
                delay: 0.15 + i * 0.09,
                ease: EASE_OUT,
              }}
            >
              <motion.div
                className={`flex size-full items-center justify-center rounded-[1.25rem] ${tones[i]}`}
                animate={{ y: [0, -10, 0] }}
                transition={{
                  duration: 5.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: i * -0.9,
                }}
              >
                <Icon className="size-[46%]" strokeWidth={1.75} />
              </motion.div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
