"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { PageHeader } from "@/components/layout/PageHeader";
import { TableCard } from "@/components/layout/DataTable";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { Permission } from "@/lib/permissions";

interface PortfolioItem {
  id: string;
  name: string;
  fancom_project_number: string;
  client_name: string;
  stage: string;
  delivery_phase: string;
  percent_complete: number;
  contract_value: number;
  planned_cost: number;
  actual_cost: number;
  estimated_finish_date: string | null;
  open_risk_count: number;
  risk_level: string;
  funding_risk_score: number;
  schedule_flag: boolean;
  cost_flag: boolean;
}

const riskClass: Record<string, string> = {
  red: "bg-red-50 text-red-700 border-red-200",
  amber: "bg-amber-50 text-amber-800 border-amber-200",
  green: "bg-green-50 text-green-700 border-green-200",
};

export default function PortfolioPage() {
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<PortfolioItem[]>("/api/v1/portfolio")
      .then(setItems)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const atRisk = items.filter((i) => i.risk_level !== "green").length;

  return (
    <ProtectedRoute permissions={[Permission.PORTFOLIO_READ]}>
      <div>
        <PageHeader
          title="Portfolio"
          description="Multi-project health across Fancom Design → Implement → Manage"
        />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <Summary label="Active projects" value={String(items.length)} />
          <Summary label="At risk" value={String(atRisk)} />
          <Summary
            label="Contract value"
            value={formatCurrency(items.reduce((s, i) => s + Number(i.contract_value || 0), 0))}
          />
          <Summary
            label="Open risk flags"
            value={String(items.reduce((s, i) => s + i.open_risk_count, 0))}
          />
        </div>

        <TableCard>
          <table className="w-full text-sm min-w-[900px]">
            <thead>
              <tr className="text-muted-foreground border-b border-border bg-muted/40">
                <th className="text-left p-4 font-medium">Project</th>
                <th className="text-left p-4 font-medium">Phase</th>
                <th className="text-right p-4 font-medium">% Complete</th>
                <th className="text-right p-4 font-medium">Contract</th>
                <th className="text-right p-4 font-medium">Risks</th>
                <th className="text-right p-4 font-medium">Flags</th>
                <th className="text-right p-4 font-medium">Health</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-muted-foreground">
                    Loading portfolio…
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-muted-foreground">
                    No active projects.{" "}
                    <Link href="/projects/new" className="text-primary underline">
                      Create one
                    </Link>
                  </td>
                </tr>
              ) : (
                items.map((p) => (
                  <tr key={p.id} className="border-b border-border/50 hover:bg-muted/20">
                    <td className="p-4">
                      <Link href={`/projects/${p.id}`} className="font-medium hover:underline">
                        {p.name}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {p.fancom_project_number} · {p.client_name}
                      </p>
                    </td>
                    <td className="p-4 capitalize">{p.delivery_phase.replaceAll("_", " ")}</td>
                    <td className="p-4 text-right tabular-nums">
                      {formatPercent(Number(p.percent_complete))}
                    </td>
                    <td className="p-4 text-right tabular-nums">
                      {formatCurrency(Number(p.contract_value))}
                    </td>
                    <td className="p-4 text-right">{p.open_risk_count}</td>
                    <td className="p-4 text-right space-x-1">
                      {p.schedule_flag && <Badge>Schedule</Badge>}
                      {p.cost_flag && <Badge variant="warning">Cost</Badge>}
                      {!p.schedule_flag && !p.cost_flag && (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full border capitalize ${
                          riskClass[p.risk_level] || riskClass.green
                        }`}
                      >
                        {p.risk_level}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </TableCard>
        <div className="mt-4">
          <Link href="/dashboard">
            <Button variant="outline" size="sm">
              Open finance dashboard
            </Button>
          </Link>
        </div>
      </div>
    </ProtectedRoute>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-border rounded-lg p-4 bg-white">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-xl font-semibold mt-1 tabular-nums">{value}</p>
    </div>
  );
}
