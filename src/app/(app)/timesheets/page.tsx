"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { PageHeader } from "@/components/layout/PageHeader";
import { TableCard } from "@/components/layout/DataTable";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { Permission } from "@/lib/permissions";
import { useAuth } from "@/contexts/AuthContext";

interface Timesheet {
  id: string;
  project_id: string;
  task_id: string | null;
  work_date: string;
  hours: number;
  description: string | null;
  billable: boolean;
}

export default function TimesheetsPage() {
  const { can } = useAuth();
  const [rows, setRows] = useState<Timesheet[]>([]);
  const [projects, setProjects] = useState<Array<{ id: string; name: string }>>([]);
  const [form, setForm] = useState({
    project_id: "",
    work_date: new Date().toISOString().slice(0, 10),
    hours: "8",
    description: "",
    billable: true,
  });

  const load = () => {
    api<Timesheet[]>("/api/v1/timesheets?mine=true").then(setRows).catch(console.error);
    api<Array<{ id: string; name: string }>>("/api/v1/projects").then(setProjects).catch(() => setProjects([]));
  };

  useEffect(() => {
    load();
  }, []);

  async function submit() {
    if (!form.project_id) return;
    await api("/api/v1/timesheets", {
      method: "POST",
      body: JSON.stringify({
        project_id: form.project_id,
        work_date: form.work_date,
        hours: Number(form.hours),
        description: form.description || null,
        billable: form.billable,
      }),
    });
    setForm({ ...form, description: "", hours: "8" });
    load();
  }

  return (
    <ProtectedRoute permissions={[Permission.TIMESHEETS_READ]}>
      <div>
        <PageHeader title="Timesheets" description="Log hours against projects and WBS tasks" />

        {can(Permission.TIMESHEETS_WRITE) && (
          <div className="border border-border rounded-lg p-4 mb-6 bg-white grid gap-3 sm:grid-cols-5">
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
              type="date"
              className="border border-border rounded px-2 py-2 text-sm"
              value={form.work_date}
              onChange={(e) => setForm({ ...form, work_date: e.target.value })}
            />
            <input
              className="border border-border rounded px-2 py-2 text-sm"
              value={form.hours}
              onChange={(e) => setForm({ ...form, hours: e.target.value })}
              placeholder="Hours"
            />
            <input
              className="border border-border rounded px-2 py-2 text-sm"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Description"
            />
            <Button onClick={submit}>Log time</Button>
          </div>
        )}

        <TableCard>
          <table className="w-full text-sm min-w-[560px]">
            <thead>
              <tr className="text-muted-foreground border-b border-border bg-muted/40">
                <th className="text-left p-4 font-medium">Date</th>
                <th className="text-left p-4 font-medium">Description</th>
                <th className="text-right p-4 font-medium">Hours</th>
                <th className="text-right p-4 font-medium">Billable</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((t) => (
                <tr key={t.id} className="border-b border-border/50">
                  <td className="p-4 whitespace-nowrap">{t.work_date}</td>
                  <td className="p-4">{t.description || "—"}</td>
                  <td className="p-4 text-right tabular-nums">{Number(t.hours)}</td>
                  <td className="p-4 text-right">{t.billable ? "Yes" : "No"}</td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-muted-foreground">
                    No timesheets yet.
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
