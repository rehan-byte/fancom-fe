"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import dynamic from "next/dynamic";
import { api, API_URL, getToken } from "@/lib/api";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, FileText, Receipt, Users, LayoutGrid } from "lucide-react";

const ProjectGantt = dynamic(() => import("@/components/ProjectGantt"), { ssr: false });

interface Project {
  id: string;
  fancom_project_number: string;
  name: string;
  contract_value: number;
  percent_invoiced: number;
  balance_remaining: number;
  stage: string;
  client_id: string;
  sharepoint_folder_url: string | null;
  milestones: Array<{ id: string; name: string; due_date: string | null; amount: number; is_invoiced: boolean }>;
}

interface Task {
  id: string;
  title: string;
  status: string;
  start_date: string | null;
  due_date: string | null;
  progress: number;
  is_milestone: boolean;
}

interface Document {
  id: string;
  filename: string;
  file_url: string | null;
  doc_type: string;
  content_summary: string | null;
}

interface Invoice {
  id: string;
  invoice_number: string;
  invoice_date: string;
  amount: number;
  total_amount: number;
  balance_remaining: number;
  status: string;
}

interface WorkOrder {
  id: string;
  contractor_name: string;
  po_number: string | null;
  scope: string | null;
  amount: number;
  status: string;
}

type Tab = "overview" | "documents" | "invoices" | "subcontractors";

export default function ProjectDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [tab, setTab] = useState<Tab>("overview");
  const [uploading, setUploading] = useState(false);

  const load = useCallback(() => {
    api<Project>(`/api/v1/projects/${id}`).then(setProject).catch(console.error);
    api<Task[]>(`/api/v1/projects/${id}/tasks`).then(setTasks).catch(() => setTasks([]));
    api<Document[]>(`/api/v1/projects/${id}/documents`).then(setDocuments).catch(() => setDocuments([]));
    api<Invoice[]>(`/api/v1/projects/${id}/invoices`).then(setInvoices).catch(() => setInvoices([]));
    api<WorkOrder[]>(`/api/v1/projects/${id}/work-orders`).then(setWorkOrders).catch(() => setWorkOrders([]));
  }, [id]);

  useEffect(() => { load(); }, [load]);

  async function uploadDoc(file: File) {
    setUploading(true);
    const token = getToken();
    const form = new FormData();
    form.append("file", file);
    try {
      const res = await fetch(`${API_URL}/api/v1/projects/${id}/documents`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: form,
      });
      if (!res.ok) throw new Error("Upload failed");
      load();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function invoiceMilestone(milestoneId: string, name: string, amount: number) {
    if (!project) return;
    const today = new Date().toISOString().slice(0, 10);
    try {
      await api("/api/v1/projects/invoices", {
        method: "POST",
        body: JSON.stringify({
          client_id: project.client_id,
          project_id: project.id,
          milestone_id: milestoneId,
          invoice_date: today,
          line_items: [{ description: name, amount }],
        }),
      });
      load();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Invoice failed");
    }
  }

  async function closeProject() {
    if (!confirm("Mark this project as complete?")) return;
    await api(`/api/v1/projects/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ stage: "complete" }),
    });
    load();
  }

  if (!project) return <div className="text-muted-foreground">Loading project...</div>;

  const tabs: { key: Tab; label: string; icon: React.ElementType }[] = [
    { key: "overview", label: "Overview", icon: LayoutGrid },
    { key: "documents", label: "Documents", icon: FileText },
    { key: "invoices", label: "Invoices", icon: Receipt },
    { key: "subcontractors", label: "Subcontractors", icon: Users },
  ];

  return (
    <div>
      <div className="flex justify-between items-start mb-6">
        <div>
          <p className="text-muted-foreground text-sm">{project.fancom_project_number}</p>
          <h1 className="text-2xl font-bold">{project.name}</h1>
          <Badge className="mt-2 capitalize">{project.stage}</Badge>
        </div>
        <div className="flex gap-2">
          {project.sharepoint_folder_url && (
            <a href={project.sharepoint_folder_url} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="sm">Blue Folder</Button>
            </a>
          )}
          {project.stage !== "complete" && (
            <Button variant="outline" size="sm" onClick={closeProject}>Mark Complete</Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard label="Contract Value" value={formatCurrency(project.contract_value)} />
        <StatCard label="Invoiced" value={formatPercent(project.percent_invoiced)} />
        <StatCard label="Remaining" value={formatCurrency(project.balance_remaining)} />
      </div>

      <div className="flex gap-1 border-b border-border mb-6">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex items-center gap-2 px-4 py-2 text-sm border-b-2 -mb-px transition-colors ${
              tab === key ? "border-primary text-primary font-medium" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <>
          <Card className="mb-6">
            <CardHeader><CardTitle className="text-base">Milestones</CardTitle></CardHeader>
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-sm min-w-[560px]">
                <thead>
                  <tr className="text-muted-foreground border-b border-border">
                    <th className="text-left p-4">Name</th>
                    <th className="text-right p-4">Due</th>
                    <th className="text-right p-4">Amount</th>
                    <th className="text-right p-4">Status</th>
                    <th className="text-right p-4">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {project.milestones.map((m) => (
                    <tr key={m.id} className="border-b border-border/50">
                      <td className="p-4">{m.name}</td>
                      <td className="p-4 text-right">{m.due_date || "—"}</td>
                      <td className="p-4 text-right">{formatCurrency(m.amount)}</td>
                      <td className="p-4 text-right">{m.is_invoiced ? "Invoiced" : "Pending"}</td>
                      <td className="p-4 text-right">
                        {!m.is_invoiced && m.amount > 0 && (
                          <Button size="sm" variant="outline" onClick={() => invoiceMilestone(m.id, m.name, m.amount)}>
                            Create Invoice
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {project.milestones.length === 0 && (
                    <tr><td colSpan={5} className="p-6 text-center text-muted-foreground">No milestones defined</td></tr>
                  )}
                </tbody>
              </table>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">Gantt Chart</CardTitle></CardHeader>
            <CardContent>
              <ProjectGantt projectId={id} tasks={tasks} milestones={project.milestones} />
            </CardContent>
          </Card>
        </>
      )}

      {tab === "documents" && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Project Documents</CardTitle>
            <label className="cursor-pointer">
              <input type="file" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadDoc(f); }} />
              <Button variant="outline" size="sm" disabled={uploading} type="button">
                <Upload size={14} className="mr-1" />{uploading ? "Uploading..." : "Upload"}
              </Button>
            </label>
          </CardHeader>
          <CardContent>
            {documents.length === 0 ? (
              <p className="text-muted-foreground text-sm py-4">
                No documents yet. Upload proposals, contracts, POs, or tracking sheets.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {documents.map((d) => (
                  <li key={d.id} className="py-3 flex justify-between items-center">
                    <div>
                      <p className="font-medium text-sm">{d.filename}</p>
                      <p className="text-xs text-muted-foreground capitalize">{d.doc_type} — {d.content_summary}</p>
                    </div>
                    {d.file_url && (
                      <a href={`${API_URL}${d.file_url}`} target="_blank" rel="noopener noreferrer">
                        <Button size="sm" variant="ghost">Open</Button>
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      )}

      {tab === "invoices" && (
        <Card>
          <CardHeader><CardTitle className="text-base">Client Invoices</CardTitle></CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-sm min-w-[480px]">
              <thead>
                <tr className="text-muted-foreground border-b border-border">
                  <th className="text-left p-4">Invoice #</th>
                  <th className="text-left p-4">Date</th>
                  <th className="text-right p-4">Amount</th>
                  <th className="text-right p-4">Balance</th>
                  <th className="text-right p-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv.id} className="border-b border-border/50">
                    <td className="p-4">{inv.invoice_number}</td>
                    <td className="p-4">{inv.invoice_date}</td>
                    <td className="p-4 text-right">{formatCurrency(inv.total_amount)}</td>
                    <td className="p-4 text-right">{formatCurrency(inv.balance_remaining)}</td>
                    <td className="p-4 text-right capitalize">{inv.status}</td>
                  </tr>
                ))}
                {invoices.length === 0 && (
                  <tr><td colSpan={5} className="p-6 text-center text-muted-foreground">No invoices yet</td></tr>
                )}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {tab === "subcontractors" && (
        <Card>
          <CardHeader><CardTitle className="text-base">Subcontractor POs</CardTitle></CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-sm min-w-[480px]">
              <thead>
                <tr className="text-muted-foreground border-b border-border">
                  <th className="text-left p-4">Contractor</th>
                  <th className="text-left p-4">PO #</th>
                  <th className="text-right p-4">Amount</th>
                  <th className="text-right p-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {workOrders.map((wo) => (
                  <tr key={wo.id} className="border-b border-border/50">
                    <td className="p-4">{wo.contractor_name}</td>
                    <td className="p-4">{wo.po_number || "—"}</td>
                    <td className="p-4 text-right">{formatCurrency(wo.amount)}</td>
                    <td className="p-4 text-right capitalize">{wo.status}</td>
                  </tr>
                ))}
                {workOrders.length === 0 && (
                  <tr>
                    <td colSpan={4} className="p-6 text-center text-muted-foreground">
                      No subcontractor POs. Example: Barry Weekes PO for Marmora School.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <Card className="p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-xl font-bold mt-1">{value}</p>
    </Card>
  );
}
