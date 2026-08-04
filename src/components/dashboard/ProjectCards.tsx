import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/layout/StatusBadge";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { AlertTriangle, ExternalLink } from "lucide-react";
import type { DashboardData } from "./types";

export function ProjectCards({
  projects,
  alerts,
}: {
  projects: DashboardData["active_projects"];
  alerts: DashboardData["morning_alerts"];
}) {
  const fundingAlert =
    alerts.find((a) => a.title.toLowerCase().includes("funding")) ??
    (projects.some((p) => (p.funding_risk_score ?? 0) > 60)
      ? {
          title: "AI: Funding shortfall predicted",
          message:
            "At current billing rate, estimated gap before project completion. Stakeholder email recommended.",
        }
      : null);

  return (
    <Card className="h-full overflow-hidden">
      <CardHeader className="pb-2 flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-base font-semibold">Active projects</CardTitle>
          <p className="text-xs text-muted-foreground">hover for Gantt + SharePoint folder</p>
        </div>
        <Link href="/projects" className="text-xs text-primary hover:underline font-medium">
          View all →
        </Link>
      </CardHeader>
      <CardContent>
        {projects.length === 0 ? (
          <p className="text-sm text-muted-foreground py-8 text-center">No active projects yet.</p>
        ) : (
          <div className="space-y-4">
            {projects.slice(0, 4).map((p) => (
              <Link
                key={p.id}
                href={`/projects/${p.id}`}
                className="block rounded-lg border border-border p-4 hover:border-primary/30 hover:shadow-sm transition-all"
              >
                <div className="flex justify-between items-start gap-2 mb-1 min-w-0">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-medium text-sm truncate">{p.name}</h3>
                    <p className="text-xs text-muted-foreground truncate">{p.client_name}</p>
                  </div>
                  <div className="shrink-0">
                    <StatusBadge status={p.billing_status} />
                  </div>
                </div>
                <div className="mt-2 h-1.5 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      p.stage === "overdue" ? "bg-danger" : "bg-primary"
                    }`}
                    style={{ width: `${Math.min(p.percent_invoiced, 100)}%` }}
                  />
                </div>
                <div className="flex justify-between gap-3 mt-2 text-xs text-muted-foreground min-w-0">
                  <span className="truncate min-w-0">
                    {p.next_milestone_name
                      ? `${p.next_milestone_name}`
                      : `${formatCurrency(p.balance_remaining)} outstanding`}
                  </span>
                  <span className="font-medium text-foreground tabular-nums shrink-0 whitespace-nowrap">
                    {p.next_milestone_date
                      ? formatCurrency(p.balance_remaining)
                      : formatPercent(p.percent_invoiced)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}

        {fundingAlert && (
          <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50/80 p-4">
            <p className="font-medium text-sm flex items-center gap-2">
              <AlertTriangle size={14} className="text-warning shrink-0" />
              {fundingAlert.title}
            </p>
            <p className="text-xs text-muted-foreground mt-1">{fundingAlert.message}</p>
            <Button variant="outline" size="sm" className="mt-3 bg-white h-8 text-xs">
              Prepare email
              <ExternalLink size={12} className="ml-1.5" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
