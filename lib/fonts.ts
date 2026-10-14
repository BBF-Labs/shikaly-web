import { Bricolage_Grotesque, DM_Sans, Geist_Mono } from "next/font/google";
import { cn } from "@/lib/utils";

export const bricolageGrotesque = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

/** Body copy on the account screens (`font-body`). */
export const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const fontVariables = cn(bricolageGrotesque.variable, dmSans.variable, geistMono.variable);
