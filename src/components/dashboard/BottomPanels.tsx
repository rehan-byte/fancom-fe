import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/layout/StatusBadge";
import { formatCurrency } from "@/lib/utils";
import type { DashboardData } from "./types";

export function ContractorTable({
  contractors,
}: {
  contractors: DashboardData["contractor_invoices"];
}) {
  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">Employee / contractor invoices</CardTitle>
        <p className="text-xs text-muted-foreground">urgent = 60+ days unpaid</p>
      </CardHeader>
      <CardContent className="p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-muted-foreground border-b border-border text-xs">
              <th className="text-left py-2 px-4 font-medium">Name</th>
              <th className="text-left py-2 px-4 font-medium">Project</th>
              <th className="text-right py-2 px-4 font-medium">Amount</th>
              <th className="text-right py-2 px-4 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {contractors.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-8 text-center text-muted-foreground text-sm">
                  No contractor invoices
                </td>
              </tr>
            ) : (
              contractors.slice(0, 6).map((c) => (
                <tr key={c.id} className="border-b border-border/60 hover:bg-muted/40">
                  <td className="py-2.5 px-4 text-sm">{c.contractor_name}</td>
                  <td className="py-2.5 px-4 text-sm text-muted-foreground">
                    {c.project_name ?? "Various"}
                  </td>
                  <td className="text-right py-2.5 px-4 font-medium text-sm">{formatCurrency(c.amount)}</td>
                  <td className="text-right py-2.5 px-4">
                    <StatusBadge status={c.status} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}

export function ProposalsSummary({ summary }: { summary: DashboardData["proposals_summary"] }) {
  const boxes = [
    {
      label: "Outstanding",
      count: summary.total_outstanding_count,
      value: summary.total_outstanding_value,
      countClass: "text-foreground",
    },
    {
      label: "Sent this mo.",
      count: summary.sent_this_month_count,
      value: summary.sent_this_month_value,
      countClass: "text-primary",
    },
    {
      label: "Won this mo.",
      count: summary.won_this_month_count,
      value: summary.won_this_month_value,
      countClass: "text-success",
    },
  ];

  return (
    <Card>
      <CardHeader className="pb-2 flex flex-row items-center justify-between">
        <CardTitle className="text-base font-semibold">Proposals pipeline</CardTitle>
        <span className="text-xs text-muted-foreground">this month</span>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-3">
          {boxes.map((box) => (
            <div key={box.label} className="rounded-lg border border-border p-3 text-center">
              <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wide">
                {box.label}
              </p>
              <p className={`text-2xl font-bold mt-1 ${box.countClass}`}>{box.count}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{formatCurrency(box.value)}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
