"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useDashboardWebSocket } from "@/hooks/useWebSocket";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/layout/EmptyState";
import { Button } from "@/components/ui/button";
import { MorningAlerts } from "@/components/dashboard/MorningAlerts";
import { KPIGrid } from "@/components/dashboard/KPIGrid";
import { ARAgingChart } from "@/components/dashboard/ARAgingChart";
import { RevenueForecastChart } from "@/components/dashboard/RevenueForecastChart";
import { APAgingTable } from "@/components/dashboard/APAgingTable";
import { ProjectCards } from "@/components/dashboard/ProjectCards";
import { ContractorTable, ProposalsSummary } from "@/components/dashboard/BottomPanels";
import { HSTPayrollTracker } from "@/components/dashboard/HSTPayrollTracker";
import { DashboardSkeleton } from "@/components/dashboard/DashboardSkeleton";
import type { DashboardData } from "@/components/dashboard/types";

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [live, setLive] = useState(false);
  const [error, setError] = useState(false);

  const load = useCallback(() => {
    api<DashboardData>("/api/v1/dashboard")
      .then((d) => {
        setData(d);
        setError(false);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useDashboardWebSocket(
    useCallback(
      (event) => {
        const e = event as { type: string };
        if (e.type === "qbo_webhook" || e.type === "connected") {
          setLive(true);
          load();
        }
      },
      [load]
    )
  );

  if (loading) return <DashboardSkeleton />;

  if (error || !data) {
    return (
      <EmptyState
        title="Could not load dashboard"
        description="Please sign in or check that the API is running."
        actionLabel="Go to login"
        actionHref="/login"
      />
    );
  }

  const isEmpty =
    data.ar_summary.total_outstanding === 0 &&
    data.active_projects.length === 0 &&
    data.contractor_invoices.length === 0;

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description={
          live ? (
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-success animate-pulse" />
              Live data from QBO
            </span>
          ) : (
            "Financial command center — AR, AP, projects & pipeline"
          )
        }
      >
        {data.cash_health_score != null && (
          <div className="text-center px-4 py-2 rounded-lg border border-border bg-white shadow-card">
            <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">Cash Health</p>
            <p
              className={`text-2xl font-bold ${
                data.cash_health_score >= 70
                  ? "text-success"
                  : data.cash_health_score >= 50
                  ? "text-warning"
                  : "text-danger"
              }`}
            >
              {data.cash_health_score}
            </p>
          </div>
        )}
      </PageHeader>

      {isEmpty && (
        <div className="mb-6 rounded-lg border border-dashed border-border bg-white p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <p className="font-medium text-foreground">No data yet</p>
            <p className="text-sm text-muted-foreground mt-1">
              Import your AR Reports and project tracking Excel files to populate the dashboard.
            </p>
          </div>
          <Link href="/settings/data-import">
            <Button>Import Excel Data</Button>
          </Link>
        </div>
      )}

      <MorningAlerts alerts={data.morning_alerts} />
      <KPIGrid data={data} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6 items-start">
        <div className="min-w-0">
          <ARAgingChart ar={data.ar_summary} />
        </div>
        <div className="min-w-0">
          <RevenueForecastChart forecast={data.revenue_forecast} />
        </div>
        <div className="min-w-0">
          <APAgingTable ap={data.ap_aging} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6 items-start">
        <div className="min-w-0">
          <ProjectCards projects={data.active_projects} alerts={data.morning_alerts} />
        </div>
        <div className="min-w-0">
          <ContractorTable contractors={data.contractor_invoices} />
        </div>
        <div className="min-w-0 space-y-6">
          <ProposalsSummary summary={data.proposals_summary} />
          <HSTPayrollTracker items={data.hst_payroll_items} />
        </div>
      </div>
    </div>
  );
}
