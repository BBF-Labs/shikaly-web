import { CheckCircle2, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const PHASES = [
  {
    phase: "Phase 01",
    title: "Core Architecture & Ledger Engine",
    date: "Q3 - Q4",
    status: "Completed",
    statusColor: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
    description:
      "Built the modular monolith backend, 64-bit integer pesewas ledger, Paystack webhook pipeline, and offline IndexedDB synchronization queue.",
    deliverables: [
      "Modular monolith across 23 bounded contexts",
      "Strict tenant & multi-branch isolation",
      "Cryptographic SHA-256 audit chaining",
    ],
  },
  {
    phase: "Phase 02",
    title: "Closed Merchant Pilot & Field Hardening",
    date: "Current Phase",
    status: "In Progress",
    statusColor: "text-amber-400 border-amber-500/30 bg-amber-500/10",
    description:
      "Active testing with 20 supermarkets, pharmacies, and wholesale merchants in Accra and Kumasi. Stress-testing offline sales during real-world network outages.",
    deliverables: [
      "Live ESC/POS thermal printer drivers & barcode scanners",
      "Sub-3 second MoMo push checkout verification",
      "Shift count reconciliation & cashier PIN locks",
    ],
  },
  {
    phase: "Phase 03",
    title: "Public Launch & Shikaly Hardware Kits",
    date: "Q1 Launch",
    status: "Target",
    statusColor: "text-teal-400 border-teal-500/30 bg-teal-500/10",
    description:
      "General availability across Ghana. Turnkey plug-and-play POS terminal hardware kits with integrated thermal printers, cash drawers, and barcode guns.",
    deliverables: [
      "Self-serve merchant onboarding & Paystack KYC",
      "Automated GRA E-VAT fiscal signature transmission",
      "Multi-branch automated rebalancing & dispatch",
    ],
  },
  {
    phase: "Phase 04",
    title: "B2B Marketplace & Inventory Financing",
    date: "Q2 - Q3",
    status: "Upcoming",
    statusColor: "text-muted-foreground border-white/10 bg-white/[0.03]",
    description:
      "Direct digital ordering from Ghana's top FMCG distributors (Nestle, Unilever, FanMilk, Wilmar) with data-backed supplier credit lines based on verified POS turnover.",
    deliverables: [
      "1-Click supplier catalog reordering",
      "Automated trade credit underwriting",
      "Universal Ghanaian business directory",
    ],
  },
];

export function RoadmapTimeline() {
  return (
    <section id="timeline" className="py-20 relative">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center mb-16">
          <Badge
            variant="outline"
            className="mb-4 border-teal-500/30 bg-teal-500/10 text-teal-400 px-3 py-1 text-xs"
          >
            <Calendar className="h-3.5 w-3.5 mr-1.5" />
            Execution Roadmap
          </Badge>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
            From pilot validation to national scale.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-muted-foreground leading-relaxed">
            We are rolling out thoughtfully with real merchants on the ground in
            Greater Accra and Ashanti region to guarantee rock-solid reliability
            before public launch.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {PHASES.map((p, i) => (
            <div
              key={i}
              className="relative flex flex-col justify-between rounded-3xl border border-white/10 bg-linear-to-b from-white/4 to-black/30 p-6 backdrop-blur-xl transition-all duration-300 hover:border-white/20"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-muted-foreground">
                    {p.phase}
                  </span>
                  <Badge
                    variant="outline"
                    className={`text-[10px] font-semibold px-2 py-0.5 ${p.statusColor}`}
                  >
                    {p.status}
                  </Badge>
                </div>
                <h3 className="text-base font-bold text-white mb-2">
                  {p.title}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed mb-4">
                  {p.description}
                </p>
              </div>

              <div className="pt-4 border-t border-white/8 space-y-2">
                <span className="text-[11px] font-semibold text-white/80 block">
                  Key Milestones:
                </span>
                <ul className="space-y-1.5 text-xs text-muted-foreground">
                  {p.deliverables.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-[11px]"
                    >
                      <CheckCircle2 className="h-3 w-3 mt-0.5 shrink-0 text-emerald-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
