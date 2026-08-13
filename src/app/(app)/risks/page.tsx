"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { PageHeader } from "@/components/layout/PageHeader";
import { TableCard } from "@/components/layout/DataTable";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { Permission } from "@/lib/permissions";
import { useAuth } from "@/contexts/AuthContext";

interface Risk {
  id: string;
  project_id: string;
  title: string;
  category: string;
  probability: number;
  impact: number;
  status: string;
  ai_score: number | null;
  ai_narrative: string | null;
}

export default function RisksPage() {
  const { can } = useAuth();
  const [risks, setRisks] = useState<Risk[]>([]);
  const [projects, setProjects] = useState<Array<{ id: string; name: string }>>([]);
  const [form, setForm] = useState({ project_id: "", title: "", category: "schedule", probability: 3, impact: 3 });

  const load = () => {
    api<Risk[]>("/api/v1/risks").then(setRisks).catch(console.error);
    api<Array<{ id: string; name: string }>>("/api/v1/projects").then(setProjects).catch(() => setProjects([]));
  };

  useEffect(() => {
    load();
  }, []);

  async function createRisk() {
    if (!form.project_id || !form.title) return;
    await api(`/api/v1/projects/${form.project_id}/risks`, {
      method: "POST",
      body: JSON.stringify(form),
    });
    setForm({ ...form, title: "" });
    load();
  }

  async function updateStatus(id: string, status: string) {
    await api(`/api/v1/risks/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
    load();
  }

  return (
    <ProtectedRoute permissions={[Permission.RISKS_READ]}>
      <div>
        <PageHeader title="Risk Register" description="Schedule, cost, site, and funding risks across delivery" />

        {can(Permission.RISKS_WRITE) && (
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
              className="border border-border rounded px-2 py-2 text-sm sm:col-span-2"
              placeholder="Risk title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <select
              className="border border-border rounded px-2 py-2 text-sm"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              <option value="schedule">Schedule</option>
              <option value="cost">Cost</option>
              <option value="resource">Resource</option>
              <option value="site">Site</option>
              <option value="client">Client</option>
              <option value="funding">Funding</option>
              <option value="other">Other</option>
            </select>
            <Button onClick={createRisk}>Add risk</Button>
          </div>
        )}

        <TableCard>
          <table className="w-full text-sm min-w-[800px]">
            <thead>
              <tr className="text-muted-foreground border-b border-border bg-muted/40">
                <th className="text-left p-4 font-medium">Risk</th>
                <th className="text-left p-4 font-medium">Category</th>
                <th className="text-right p-4 font-medium">P×I</th>
                <th className="text-right p-4 font-medium">AI score</th>
                <th className="text-right p-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {risks.map((r) => (
                <tr key={r.id} className="border-b border-border/50 align-top">
                  <td className="p-4">
                    <Link href={`/projects/${r.project_id}?tab=risks`} className="font-medium hover:underline">
                      {r.title}
                    </Link>
                    {r.ai_narrative && (
                      <p className="text-xs text-muted-foreground mt-1 max-w-xl">{r.ai_narrative}</p>
                    )}
                  </td>
                  <td className="p-4 capitalize">{r.category}</td>
                  <td className="p-4 text-right tabular-nums">
                    {r.probability}×{r.impact}
                  </td>
                  <td className="p-4 text-right tabular-nums">{r.ai_score ?? "—"}</td>
                  <td className="p-4 text-right">
                    {can(Permission.RISKS_WRITE) ? (
                      <select
                        className="border border-border rounded px-2 py-1 text-sm"
                        value={r.status}
                        onChange={(e) => updateStatus(r.id, e.target.value)}
                      >
                        <option value="open">Open</option>
                        <option value="mitigating">Mitigating</option>
                        <option value="closed">Closed</option>
                        <option value="accepted">Accepted</option>
                      </select>
                    ) : (
                      <span className="capitalize">{r.status}</span>
                    )}
                  </td>
                </tr>
              ))}
              {risks.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-muted-foreground">
                    No risks logged. Run AI detect on a project or add manually.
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
