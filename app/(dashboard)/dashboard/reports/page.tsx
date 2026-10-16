"use client";

import { toast } from "sonner";

import { ReportsView } from "@/components/dashboard";

export default function ReportsPage() {
  return (
    <ReportsView
      onExportCsv={() => toast.success("Report data exported to CSV")}
    />
  );
}
