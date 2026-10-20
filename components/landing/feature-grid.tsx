import {
  WifiOff,
  GitBranch,
  Smartphone,
  FileCheck2,
  Lock,
  Scale,
  Store,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

const FEATURES = [
  {
    icon: WifiOff,
    title: "Offline-First Resilience",
    badge: "Zero Downtime",
    description:
      "Keep ringing sales and printing receipts uninterrupted during fiber cuts or Dumsor. Transactions buffer locally and reconcile automatically with exponential backoff when connectivity returns.",
    gradient: "from-emerald-500/20 to-teal-500/5",
    iconColor: "text-emerald-400",
  },
  {
    icon: GitBranch,
    title: "Multi-Branch Architecture",
    badge: "Unified Fleet",
    description:
      "Manage Accra, Kumasi, and Takoradi branches from one pane of glass. Sync catalogues instantly, enforce localized price tiers, and execute inter-branch stock transfers with maker-checker approvals.",
    gradient: "from-teal-500/20 to-cyan-500/5",
    iconColor: "text-teal-400",
  },
  {
    icon: Smartphone,
    title: "Instant Paystack & MoMo",
    badge: "Under 3 Seconds",
    description:
      "Send payment prompts directly to customer phones across MTN MoMo, Telecel Cash, and AT Money. Real-time webhooks confirm transactions immediately, cutting checkout queues in half.",
    gradient: "from-amber-500/20 to-emerald-500/5",
    iconColor: "text-amber-400",
  },
  {
    icon: FileCheck2,
    title: "GRA E-VAT Compliance",
    badge: "Audit-Proof",
    description:
      "Automatically compute VAT (15%), NHIL (2.5%), and GETFund (2.5%). Generate GRA-compliant fiscal invoices with embedded QR verification codes directly on standard 80mm thermal printers.",
    gradient: "from-blue-500/20 to-teal-500/5",
    iconColor: "text-blue-400",
  },
  {
    icon: Lock,
    title: "Cashier PINs & Shift Security",
    badge: "Hardware Locked",
    description:
      "Cashiers unlock assigned registers using rapid 4-6 digit PINs. Cash drawers track opening float and closing count with manager step-up challenges for discounts and returns.",
    gradient: "from-purple-500/20 to-pink-500/5",
    iconColor: "text-purple-400",
  },
  {
    icon: Scale,
    title: "Append-Only Pesewas Ledger",
    badge: "Bank Grade",
    description:
      "Double-entry bookkeeping where every transaction is stored as integer minor units (pesewas). Cryptographic SHA-256 hash chaining guarantees zero drift, zero balance tampering.",
    gradient: "from-emerald-500/20 to-teal-500/5",
    iconColor: "text-emerald-400",
  },
];

export function FeatureGrid() {
  return (
    <section id="features" className="py-20 relative">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center mb-16">
          <Badge
            variant="outline"
            className="mb-4 border-emerald-500/30 bg-emerald-500/10 text-emerald-400 px-3 py-1 text-xs"
          >
            <Store className="h-3.5 w-3.5 mr-1.5" />
            Built Specifically For Ghanaian Commerce
          </Badge>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
            Engineered to endure the realities of African retail.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-muted-foreground leading-relaxed">
            Generic cloud POS systems break down when the internet drops.
            Shikaly was designed from day one with an offline-first
            architecture, local mobile money rails, and compliant fiscalization.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {FEATURES.map((feat, i) => {
            const Icon = feat.icon;
            return (
              <div
                key={i}
                className="group relative rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.03] to-black/30 p-8 backdrop-blur-xl transition-all duration-300 hover:border-white/20 hover:-translate-y-1 hover:shadow-2xl hover:shadow-emerald-500/10"
              >
                <div
                  className={`absolute inset-0 rounded-3xl bg-gradient-to-b ${feat.gradient} opacity-0 transition-opacity duration-300 group-hover:opacity-100 pointer-events-none`}
                />
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05] shadow-inner">
                      <Icon className={`h-6 w-6 ${feat.iconColor}`} />
                    </div>
                    <Badge
                      variant="outline"
                      className="border-white/10 bg-white/[0.03] text-muted-foreground text-[11px] font-medium"
                    >
                      {feat.badge}
                    </Badge>
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2 group-hover:text-emerald-400 transition-colors">
                    {feat.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {feat.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
