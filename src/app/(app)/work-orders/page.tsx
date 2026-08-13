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

interface WorkOrder {
  id: string;
  project_id: string;
  contractor_name: string;
  po_number: string | null;
  scope: string | null;
  amount: number;
  progress: number;
  status: string;
  issued_date: string | null;
}

const WO_STATUSES = [
  "draft",
  "issued",
  "accepted",
  "in_progress",
  "submitted",
  "approved",
  "paid",
];

export default function WorkOrdersPage() {
  const { can } = useAuth();
  const [rows, setRows] = useState<WorkOrder[]>([]);
  const [projects, setProjects] = useState<Array<{ id: string; name: string }>>([]);
  const [form, setForm] = useState({
    project_id: "",
    contractor_name: "",
    po_number: "",
    scope: "",
    amount: "0",
    status: "issued",
  });

  const load = () => {
    api<WorkOrder[]>("/api/v1/work-orders").then(setRows).catch(console.error);
    api<Array<{ id: string; name: string }>>("/api/v1/projects").then(setProjects).catch(() => setProjects([]));
  };

  useEffect(() => {
    load();
  }, []);

  async function createWO() {
    if (!form.project_id || !form.contractor_name) return;
    await api(`/api/v1/projects/${form.project_id}/work-orders`, {
      method: "POST",
      body: JSON.stringify({
        contractor_name: form.contractor_name,
        po_number: form.po_number || null,
        scope: form.scope || null,
        amount: Number(form.amount),
        status: form.status,
      }),
    });
    setForm({ ...form, contractor_name: "", po_number: "", scope: "", amount: "0" });
    load();
  }

  async function setStatus(id: string, status: string) {
    await api(`/api/v1/work-orders/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    load();
  }

  return (
    <ProtectedRoute permissions={[Permission.WORKORDERS_READ]}>
      <div>
        <PageHeader
          title="Work Orders"
          description="Internal contractor packages — draft → issued → approved → paid"
        />

        {can(Permission.WORKORDERS_WRITE) && (
          <div className="border border-border rounded-lg p-4 mb-6 bg-white grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <select
              className="border border-border rounded px-2 py-2 text-sm"
              value={form.project_id}
              onChange={(e) => setForm({ ...form, project_id: e.target.value })}
            >
              <option value="">Project…</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <input
              className="border border-border rounded px-2 py-2 text-sm"
              placeholder="Contractor"
              value={form.contractor_name}
              onChange={(e) => setForm({ ...form, contractor_name: e.target.value })}
            />
            <input
              className="border border-border rounded px-2 py-2 text-sm"
              placeholder="PO #"
              value={form.po_number}
              onChange={(e) => setForm({ ...form, po_number: e.target.value })}
            />
            <input
              className="border border-border rounded px-2 py-2 text-sm"
              placeholder="Amount"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
            />
            <input
              className="border border-border rounded px-2 py-2 text-sm"
              placeholder="Scope"
              value={form.scope}
              onChange={(e) => setForm({ ...form, scope: e.target.value })}
            />
            <Button onClick={createWO}>Issue WO</Button>
          </div>
        )}

        <TableCard>
          <table className="w-full text-sm min-w-[800px]">
            <thead>
              <tr className="text-muted-foreground border-b border-border bg-muted/40">
                <th className="text-left p-4 font-medium">Contractor</th>
                <th className="text-left p-4 font-medium">PO</th>
                <th className="text-right p-4 font-medium">Amount</th>
                <th className="text-right p-4 font-medium">Progress</th>
                <th className="text-right p-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((wo) => (
                <tr key={wo.id} className="border-b border-border/50">
                  <td className="p-4">
                    <Link href={`/projects/${wo.project_id}?tab=contractors`} className="font-medium hover:underline">
                      {wo.contractor_name}
                    </Link>
                    <p className="text-xs text-muted-foreground line-clamp-1">{wo.scope}</p>
                  </td>
                  <td className="p-4">{wo.po_number || "—"}</td>
                  <td className="p-4 text-right tabular-nums">{formatCurrency(Number(wo.amount))}</td>
                  <td className="p-4 text-right tabular-nums">{wo.progress}%</td>
                  <td className="p-4 text-right">
                    {can(Permission.WORKORDERS_WRITE) ? (
                      <select
                        className="border border-border rounded px-2 py-1 text-sm"
                        value={wo.status}
                        onChange={(e) => setStatus(wo.id, e.target.value)}
                      >
                        {WO_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <StatusBadge status={wo.status} />
                    )}
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-muted-foreground">
                    No work orders yet.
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
