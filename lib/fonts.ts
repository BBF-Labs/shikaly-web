import { Bricolage_Grotesque, Geist_Mono } from "next/font/google";
import { cn } from "@/lib/utils";

export const bricolageGrotesque = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

export const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const fontVariables = cn(bricolageGrotesque.variable, geistMono.variable);


