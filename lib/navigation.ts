import {
  LayoutGrid,
  Layers,
  Milestone,
  HelpCircle,
  type LucideIcon,
} from "lucide-react";

export interface INavigationItem {
  label: string;
  href: string;
  icon?: LucideIcon;
  section?: string;
}

/**
 * Landing navigation anchors.
 */
export const NAV_ITEMS: INavigationItem[] = [
  {
    label: "Features",
    href: "#features",
    icon: LayoutGrid,
    section: "Platform",
  },
  {
    label: "Architecture",
    href: "#architecture",
    icon: Layers,
    section: "Platform",
  },
  {
    label: "Roadmap",
    href: "#roadmap",
    icon: Milestone,
    section: "Updates",
  },
  {
    label: "FAQ",
    href: "#faq",
    icon: HelpCircle,
    section: "Support",
  },
];
