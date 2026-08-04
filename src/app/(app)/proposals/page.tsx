"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { PageHeader } from "@/components/layout/PageHeader";
import { TableCard } from "@/components/layout/DataTable";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { Permission } from "@/lib/permissions";
import { formatCurrency } from "@/lib/utils";
import { ArrowRight, Plus } from "lucide-react";

interface Proposal {
  id: string;
  title: string;
  value: number;
  status: string;
  submitted_date: string | null;
  won_date: string | null;
  client_name: string | null;
  fancom_project_number: string | null;
  project_id: string | null;
}

const STATUS_COLORS: Record<string, string> = {
  draft: "secondary",
  sent: "default",
  negotiating: "outline",
  won: "default",
  lost: "destructive",
};

export default function ProposalsPage() {
  const router = useRouter();
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [title, setTitle] = useState("");
  const [clientName, setClientName] = useState("");
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);

  function load() {
    api<Proposal[]>("/api/v1/proposals").then(setProposals).catch(console.error);
  }

  useEffect(() => { load(); }, []);

  async function createProposal(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await api("/api/v1/proposals", {
        method: "POST",
        body: JSON.stringify({
          title,
          value: parseFloat(value) || 0,
          client_name: clientName || null,
        }),
      });
      setTitle("");
      setClientName("");
      setValue("");
      load();
    } finally {
      setLoading(false);
    }
  }

  async function setStatus(id: string, status: string) {
    await api(`/api/v1/proposals/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    load();
  }

  async function convertToProject(p: Proposal) {
    if (!confirm(`Create active project from "${p.title}"?`)) return;
    setLoading(true);
    try {
      const project = await api<{ id: string }>(`/api/v1/proposals/${p.id}/convert-to-project`, {
        method: "POST",
      });
      router.push(`/projects/${project.id}`);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Conversion failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <ProtectedRoute permissions={[Permission.PROPOSALS_READ]}>
      <div>
        <PageHeader
          title="Proposals Pipeline"
          description="Draft fee proposals, send to clients, and convert won deals into active projects."
        />

        <Card className="p-6 mb-6">
          <form onSubmit={createProposal} className="grid gap-3 sm:grid-cols-4">
            <input
              placeholder="Proposal / project title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="sm:col-span-2 border border-border rounded-lg px-3 py-2 text-sm bg-background"
            />
            <input
              placeholder="Client name"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="border border-border rounded-lg px-3 py-2 text-sm bg-background"
            />
            <div className="flex gap-2">
              <input
                placeholder="Value ($)"
                type="number"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="flex-1 border border-border rounded-lg px-3 py-2 text-sm bg-background"
              />
              <Button type="submit" disabled={loading}>
                <Plus size={16} />
              </Button>
            </div>
          </form>
        </Card>

        <TableCard>
          <table className="w-full text-sm min-w-[900px]">
            <thead>
              <tr className="text-muted-foreground border-b border-border bg-muted/40">
                <th className="text-left p-4 font-medium">FNI #</th>
                <th className="text-left p-4 font-medium">Title</th>
                <th className="text-left p-4 font-medium">Client</th>
                <th className="text-right p-4 font-medium">Value</th>
                <th className="text-right p-4 font-medium">Status</th>
                <th className="text-right p-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {proposals.map((p) => (
                <tr key={p.id} className="border-b border-border/50 hover:bg-muted/20">
                  <td className="p-4 font-mono text-xs">{p.fancom_project_number || "—"}</td>
                  <td className="p-4">{p.title}</td>
                  <td className="p-4 text-muted-foreground">{p.client_name || "—"}</td>
                  <td className="p-4 text-right">{formatCurrency(p.value)}</td>
                  <td className="p-4 text-right">
                    <Badge variant={(STATUS_COLORS[p.status] || "secondary") as "default"}>
                      {p.status}
                    </Badge>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end gap-1 flex-wrap">
                      {p.status === "draft" && (
                        <Button size="sm" variant="outline" onClick={() => setStatus(p.id, "sent")}>
                          Mark Sent
                        </Button>
                      )}
                      {["draft", "sent", "negotiating"].includes(p.status) && (
                        <Button size="sm" variant="outline" onClick={() => setStatus(p.id, "won")}>
                          Won
                        </Button>
                      )}
                      {p.status === "won" && !p.project_id && (
                        <Button size="sm" onClick={() => convertToProject(p)} disabled={loading}>
                          Create Project <ArrowRight size={14} className="ml-1" />
                        </Button>
                      )}
                      {p.project_id && (
                        <Link href={`/projects/${p.project_id}`}>
                          <Button size="sm" variant="outline">View Project</Button>
                        </Link>
                      )}
                      {!p.project_id && p.status === "won" && (
                        <Link href={`/projects/new?proposalId=${p.id}`}>
                          <Button size="sm" variant="ghost">Intake Form</Button>
                        </Link>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {proposals.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-muted-foreground">
                    No proposals yet. Create one to start the pipeline.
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
