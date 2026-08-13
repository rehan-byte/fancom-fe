"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { PageHeader } from "@/components/layout/PageHeader";
import { TableCard } from "@/components/layout/DataTable";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/layout/StatusBadge";
import { api } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import { Permission } from "@/lib/permissions";
import { useAuth } from "@/contexts/AuthContext";

interface ChangeOrder {
  id: string;
  project_id: string;
  title: string;
  amount_delta: number;
  schedule_days_delta: number;
  impact_summary: string | null;
  status: string;
  submitted_date: string | null;
}

export default function ChangeOrdersPage() {
  const { can } = useAuth();
  const [rows, setRows] = useState<ChangeOrder[]>([]);

  const load = () => api<ChangeOrder[]>("/api/v1/change-orders").then(setRows).catch(console.error);
  useEffect(() => {
    load();
  }, []);

  async function approve(id: string) {
    await api(`/api/v1/change-orders/${id}/approve`, { method: "POST" });
    load();
  }

  return (
    <ProtectedRoute permissions={[Permission.CHANGEORDERS_READ]}>
      <div>
        <PageHeader title="Change Orders" description="Contract value and schedule deltas" />
        <TableCard>
          <table className="w-full text-sm min-w-[760px]">
            <thead>
              <tr className="text-muted-foreground border-b border-border bg-muted/40">
                <th className="text-left p-4 font-medium">Title</th>
                <th className="text-right p-4 font-medium">Cost Δ</th>
                <th className="text-right p-4 font-medium">Days Δ</th>
                <th className="text-left p-4 font-medium">Impact</th>
                <th className="text-right p-4 font-medium">Status</th>
                <th className="text-right p-4 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((co) => (
                <tr key={co.id} className="border-b border-border/50">
                  <td className="p-4">
                    <Link href={`/projects/${co.project_id}`} className="font-medium hover:underline">
                      {co.title}
                    </Link>
                    <p className="text-xs text-muted-foreground">{co.submitted_date || ""}</p>
                  </td>
                  <td className="p-4 text-right tabular-nums">{formatCurrency(Number(co.amount_delta))}</td>
                  <td className="p-4 text-right tabular-nums">
                    {co.schedule_days_delta > 0 ? "+" : ""}
                    {co.schedule_days_delta}
                  </td>
                  <td className="p-4 text-muted-foreground text-xs max-w-xs">{co.impact_summary || "—"}</td>
                  <td className="p-4 text-right">
                    <StatusBadge status={co.status} />
                  </td>
                  <td className="p-4 text-right">
                    {can(Permission.CHANGEORDERS_WRITE) && co.status === "submitted" && (
                      <Button size="sm" variant="outline" onClick={() => approve(co.id)}>
                        Approve
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-muted-foreground">
                    No change orders yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </TableCard>
      </div>
    </ProtectedRoute>
  );
}
