import { formatCurrency } from "@/lib/utils";
import type { DashboardData } from "./types";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function KPIGrid({ data }: { data: DashboardData }) {
  const monthLabel = `${MONTH_NAMES[new Date().getMonth()]} ${new Date().getFullYear()}`;
  const netPositive = data.ar_summary.net_cash_position >= 0;

  const kpis = [
    {
      label: "Total AR outstanding",
      value: formatCurrency(data.ar_summary.total_outstanding),
      sub: `${data.active_client_count} active client${data.active_client_count === 1 ? "" : "s"}`,
    },
    {
      label: "Collected this month",
      value: formatCurrency(data.ar_summary.total_collected_this_month),
      sub: monthLabel,
    },
    {
      label: "Net cash position",
      value: `${netPositive ? "+" : ""}${formatCurrency(data.ar_summary.net_cash_position)}`,
      sub: "AR minus contractor payables",
      valueClass: netPositive ? "text-success" : "text-danger",
    },
    {
      label: "Est. monthly revenue",
      value: formatCurrency(data.estimated_monthly_revenue),
      sub: "Based on active milestones",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-border rounded-xl overflow-hidden border border-border mb-6 shadow-card">
      {kpis.map((kpi) => (
        <div key={kpi.label} className="bg-white px-4 sm:px-5 py-4 min-w-0">
          <p className="text-xs text-muted-foreground font-medium leading-snug">{kpi.label}</p>
          <p
            className={`text-lg sm:text-xl font-semibold mt-1.5 tracking-tight tabular-nums truncate ${kpi.valueClass ?? ""}`}
            title={kpi.value}
          >
            {kpi.value}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1 leading-snug truncate">{kpi.sub}</p>
        </div>
      ))}
    </div>
  );
}
