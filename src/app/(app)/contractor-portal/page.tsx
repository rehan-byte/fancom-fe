"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { PageHeader } from "@/components/layout/PageHeader";
import { TableCard } from "@/components/layout/DataTable";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/layout/StatusBadge";
import { api } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import { Permission } from "@/lib/permissions";

interface WorkOrder {
  id: string;
  contractor_name: string;
  po_number: string | null;
  scope: string | null;
  amount: number;
  progress: number;
  progress_notes: string | null;
  status: string;
}

export default function ContractorPortalPage() {
  const [rows, setRows] = useState<WorkOrder[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [progress, setProgress] = useState<Record<string, string>>({});

  const load = () => api<WorkOrder[]>("/api/v1/work-orders").then(setRows).catch(console.error);
  useEffect(() => {
    load();
  }, []);

  async function saveProgress(id: string) {
    await api(`/api/v1/work-orders/${id}`, {
      method: "PATCH",
      body: JSON.stringify({
        progress: Number(progress[id] ?? 0),
        progress_notes: notes[id] || null,
        status: "in_progress",
      }),
    });
    load();
  }

  async function submitInvoice(id: string, amount: number) {
    await api(`/api/v1/work-orders/${id}/invoices`, {
      method: "POST",
      body: JSON.stringify({ amount }),
    });
    load();
  }

  return (
    <ProtectedRoute permissions={[Permission.CONTRACTORS_PORTAL, Permission.WORKORDERS_READ]}>
      <div>
        <PageHeader
          title="Contractor Portal"
          description="Your assigned work orders — update progress and submit invoices"
        />
        <TableCard>
          <table className="w-full text-sm min-w-[800px]">
            <thead>
              <tr className="text-muted-foreground border-b border-border bg-muted/40">
                <th className="text-left p-4 font-medium">Package</th>
                <th className="text-right p-4 font-medium">Amount</th>
                <th className="text-right p-4 font-medium">Status</th>
                <th className="text-left p-4 font-medium">Update</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((wo) => (
                <tr key={wo.id} className="border-b border-border/50 align-top">
                  <td className="p-4">
                    <p className="font-medium">{wo.contractor_name}</p>
                    <p className="text-xs text-muted-foreground">{wo.scope || wo.po_number || "—"}</p>
                  </td>
                  <td className="p-4 text-right tabular-nums">{formatCurrency(Number(wo.amount))}</td>
                  <td className="p-4 text-right">
                    <StatusBadge status={wo.status} />
                    <p className="text-xs text-muted-foreground mt-1">{wo.progress}%</p>
                  </td>
                  <td className="p-4 space-y-2 min-w-[220px]">
                    <input
                      className="border border-border rounded px-2 py-1 text-sm w-full"
                      placeholder="% complete"
                      value={progress[wo.id] ?? String(wo.progress)}
                      onChange={(e) => setProgress({ ...progress, [wo.id]: e.target.value })}
                    />
                    <textarea
                      className="border border-border rounded px-2 py-1 text-sm w-full"
                      rows={2}
                      placeholder="Progress notes"
                      value={notes[wo.id] ?? wo.progress_notes ?? ""}
                      onChange={(e) => setNotes({ ...notes, [wo.id]: e.target.value })}
                    />
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => saveProgress(wo.id)}>
                        Save
                      </Button>
                      {wo.status !== "submitted" && wo.status !== "paid" && wo.status !== "approved" && (
                        <Button size="sm" onClick={() => submitInvoice(wo.id, Number(wo.amount))}>
                          Submit invoice
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-muted-foreground">
                    No work orders assigned to your account.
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
