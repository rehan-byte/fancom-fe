"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import dynamic from "next/dynamic";
import { api, API_URL, getToken } from "@/lib/api";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Upload,
  FileText,
  Receipt,
  Users,
  LayoutGrid,
  GanttChart,
  ListTree,
  AlertTriangle,
  HardHat,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Permission } from "@/lib/permissions";

const ProjectGantt = dynamic(() => import("@/components/ProjectGantt"), { ssr: false });

interface Project {
  id: string;
  fancom_project_number: string;
  name: string;
  contract_value: number;
  percent_invoiced: number;
  balance_remaining: number;
  stage: string;
  delivery_phase?: string;
  client_id: string;
  sharepoint_folder_url: string | null;
  planned_cost?: number;
  actual_cost?: number;
  percent_complete?: number;
  milestones: Array<{ id: string; name: string; due_date: string | null; amount: number; is_invoiced: boolean }>;
}

interface Task {
  id: string;
  title: string;
  status: string;
  parent_id: string | null;
  wbs_code: string | null;
  start_date: string | null;
  due_date: string | null;
  progress: number;
  is_milestone: boolean;
  planned_hours?: number;
  planned_cost?: number;
}

interface TaskLink {
  id: string;
  predecessor_id: string;
  successor_id: string;
  dependency_type: string;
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
  progress: number;
}

interface Risk {
  id: string;
  title: string;
  category: string;
  probability: number;
  impact: number;
  status: string;
  ai_narrative: string | null;
}

interface Assignment {
  id: string;
  resource_id: string;
  task_id: string | null;
  planned_hours: number;
  planned_cost: number;
}

interface Resource {
  id: string;
  name: string;
}

interface PhaseGate {
  id: string;
  phase: string;
  gate_name: string;
  is_complete: boolean;
  notes: string | null;
}

type Tab = "overview" | "wbs" | "gantt" | "resources" | "risks" | "contractors" | "documents" | "finance";

const PHASES = [
  "pre_design",
  "schematic",
  "design_development",
  "construction_documents",
  "bid_negotiation",
  "construction",
  "commissioning",
  "training",
  "closeout",
  "post_occupancy",
];

export default function ProjectDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const { can } = useAuth();
  const [tab, setTab] = useState<Tab>("overview");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const t = new URLSearchParams(window.location.search).get("tab") as Tab | null;
    if (t) setTab(t);
  }, []);

  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [links, setLinks] = useState<TaskLink[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [risks, setRisks] = useState<Risk[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [gates, setGates] = useState<PhaseGate[]>([]);
  const [uploading, setUploading] = useState(false);
  const [taskForm, setTaskForm] = useState({ title: "", wbs_code: "", parent_id: "", start_date: "", due_date: "" });
  const [riskForm, setRiskForm] = useState({ title: "", category: "schedule" });
  const [woForm, setWoForm] = useState({ contractor_name: "", po_number: "", amount: "0", scope: "" });
  const [assignForm, setAssignForm] = useState({ resource_id: "", planned_hours: "8", planned_cost: "0" });
  const [coForm, setCoForm] = useState({ title: "", amount_delta: "0", schedule_days_delta: "0" });

  const load = useCallback(() => {
    api<Project>(`/api/v1/projects/${id}`).then(setProject).catch(console.error);
    api<Task[]>(`/api/v1/projects/${id}/tasks`).then(setTasks).catch(() => setTasks([]));
    api<TaskLink[]>(`/api/v1/projects/${id}/task-links`).then(setLinks).catch(() => setLinks([]));
    api<Document[]>(`/api/v1/projects/${id}/documents`).then(setDocuments).catch(() => setDocuments([]));
    api<Invoice[]>(`/api/v1/projects/${id}/invoices`).then(setInvoices).catch(() => setInvoices([]));
    api<WorkOrder[]>(`/api/v1/projects/${id}/work-orders`).then(setWorkOrders).catch(() => setWorkOrders([]));
    api<Risk[]>(`/api/v1/projects/${id}/risks`).then(setRisks).catch(() => setRisks([]));
    api<Assignment[]>(`/api/v1/projects/${id}/assignments`).then(setAssignments).catch(() => setAssignments([]));
    api<PhaseGate[]>(`/api/v1/projects/${id}/phase-gates`).then(setGates).catch(() => setGates([]));
    api<Resource[]>("/api/v1/resources").then(setResources).catch(() => setResources([]));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const resourceName = useMemo(() => Object.fromEntries(resources.map((r) => [r.id, r.name])), [resources]);
  const sortedTasks = useMemo(
    () => [...tasks].sort((a, b) => (a.wbs_code || "").localeCompare(b.wbs_code || "")),
    [tasks]
  );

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

  async function seedWbs() {
    await api(`/api/v1/projects/${id}/seed-wbs`, { method: "POST" });
    load();
  }

  async function detectRisks() {
    await api(`/api/v1/projects/${id}/detect-risks`, { method: "POST" });
    load();
  }

  async function setBaseline() {
    await api(`/api/v1/projects/${id}/baseline`, { method: "POST" });
    alert("Baseline saved");
    load();
  }

  async function suggestWbsAi() {
    await api(`/api/v1/agents/suggest-wbs/${id}`, { method: "POST" });
    alert("WBS suggestion queued in AI Inbox");
  }

  async function updatePhase(delivery_phase: string) {
    await api(`/api/v1/projects/${id}`, { method: "PATCH", body: JSON.stringify({ delivery_phase }) });
    load();
  }

  async function addTask() {
    if (!taskForm.title) return;
    await api(`/api/v1/projects/${id}/tasks`, {
      method: "POST",
      body: JSON.stringify({
        title: taskForm.title,
        wbs_code: taskForm.wbs_code || null,
        parent_id: taskForm.parent_id || null,
        start_date: taskForm.start_date || null,
        due_date: taskForm.due_date || null,
      }),
    });
    setTaskForm({ title: "", wbs_code: "", parent_id: "", start_date: "", due_date: "" });
    load();
  }

  async function patchTask(taskId: string, body: Record<string, unknown>) {
    await api(`/api/v1/tasks/${taskId}`, { method: "PATCH", body: JSON.stringify(body) });
    load();
  }

  async function addRisk() {
    if (!riskForm.title) return;
    await api(`/api/v1/projects/${id}/risks`, {
      method: "POST",
      body: JSON.stringify(riskForm),
    });
    setRiskForm({ title: "", category: "schedule" });
    load();
  }

  async function addWo() {
    if (!woForm.contractor_name) return;
    await api(`/api/v1/projects/${id}/work-orders`, {
      method: "POST",
      body: JSON.stringify({
        contractor_name: woForm.contractor_name,
        po_number: woForm.po_number || null,
        scope: woForm.scope || null,
        amount: Number(woForm.amount),
        status: "issued",
      }),
    });
    setWoForm({ contractor_name: "", po_number: "", amount: "0", scope: "" });
    load();
  }

  async function addAssignment() {
    if (!assignForm.resource_id) return;
    await api(`/api/v1/projects/${id}/assignments`, {
      method: "POST",
      body: JSON.stringify({
        resource_id: assignForm.resource_id,
        planned_hours: Number(assignForm.planned_hours),
        planned_cost: Number(assignForm.planned_cost),
      }),
    });
    load();
  }

  async function addCo() {
    if (!coForm.title) return;
    await api(`/api/v1/projects/${id}/change-orders`, {
      method: "POST",
      body: JSON.stringify({
        title: coForm.title,
        amount_delta: Number(coForm.amount_delta),
        schedule_days_delta: Number(coForm.schedule_days_delta),
      }),
    });
    if (can(Permission.AGENTS_RUN)) {
      await api("/api/v1/agents/change-order-impact", {
        method: "POST",
        body: JSON.stringify({
          project_id: id,
          title: coForm.title,
          amount_delta: Number(coForm.amount_delta),
          schedule_days_delta: Number(coForm.schedule_days_delta),
        }),
      }).catch(() => undefined);
    }
    setCoForm({ title: "", amount_delta: "0", schedule_days_delta: "0" });
    load();
  }

  async function completeGate(gateId: string) {
    await api(`/api/v1/phase-gates/${gateId}/complete`, { method: "POST" });
    load();
  }

  async function invoiceMilestone(milestoneId: string, name: string, amount: number) {
    if (!project) return;
    const today = new Date().toISOString().slice(0, 10);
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
  }

  if (!project) return <div className="text-muted-foreground">Loading project...</div>;

  const tabs: { key: Tab; label: string; icon: React.ElementType }[] = [
    { key: "overview", label: "Overview", icon: LayoutGrid },
    { key: "wbs", label: "WBS", icon: ListTree },
    { key: "gantt", label: "Gantt", icon: GanttChart },
    { key: "resources", label: "Resources", icon: Users },
    { key: "risks", label: "Risks", icon: AlertTriangle },
    { key: "contractors", label: "Contractors", icon: HardHat },
    { key: "documents", label: "Docs", icon: FileText },
    { key: "finance", label: "Finance", icon: Receipt },
  ];

  return (
    <div>
      <div className="flex justify-between items-start mb-6 gap-4 flex-wrap">
        <div>
          <p className="text-muted-foreground text-sm">{project.fancom_project_number}</p>
          <h1 className="text-2xl font-bold">{project.name}</h1>
          <div className="flex gap-2 mt-2 flex-wrap">
            <Badge className="capitalize">{project.stage}</Badge>
            <select
              className="text-xs border border-border rounded px-2 py-1 capitalize"
              value={project.delivery_phase || "pre_design"}
              onChange={(e) => updatePhase(e.target.value)}
              disabled={!can(Permission.PROJECTS_UPDATE)}
            >
              {PHASES.map((p) => (
                <option key={p} value={p}>
                  {p.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          {project.sharepoint_folder_url && (
            <a href={project.sharepoint_folder_url} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="sm">
                Blue Folder
              </Button>
            </a>
          )}
          {can(Permission.TASKS_WRITE) && (
            <Button variant="outline" size="sm" onClick={seedWbs}>
              Seed ICT WBS
            </Button>
          )}
          {can(Permission.AGENTS_RUN) && (
            <Button variant="outline" size="sm" onClick={suggestWbsAi}>
              AI suggest WBS
            </Button>
          )}
          {can(Permission.PROJECTS_UPDATE) && (
            <Button variant="outline" size="sm" onClick={setBaseline}>
              Set baseline
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <StatCard label="Contract Value" value={formatCurrency(project.contract_value)} />
        <StatCard label="Invoiced" value={formatPercent(project.percent_invoiced)} />
        <StatCard label="% Complete" value={`${project.percent_complete ?? 0}%`} />
        <StatCard label="Remaining" value={formatCurrency(project.balance_remaining)} />
      </div>

      <div className="flex gap-1 border-b border-border mb-6 overflow-x-auto">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex items-center gap-2 px-4 py-2 text-sm border-b-2 -mb-px transition-colors whitespace-nowrap ${
              tab === key
                ? "border-primary text-primary font-medium"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Phase gates</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {gates.map((g) => (
                <div key={g.id} className="flex items-center justify-between gap-3 text-sm border-b border-border/40 py-2">
                  <div>
                    <p className="font-medium">{g.gate_name}</p>
                    <p className="text-xs text-muted-foreground capitalize">{g.phase.replaceAll("_", " ")}</p>
                  </div>
                  {g.is_complete ? (
                    <span className="text-xs text-green-700">Complete</span>
                  ) : can(Permission.PROJECTS_UPDATE) ? (
                    <Button size="sm" variant="outline" onClick={() => completeGate(g.id)}>
                      Complete
                    </Button>
                  ) : (
                    <span className="text-xs text-muted-foreground">Open</span>
                  )}
                </div>
              ))}
              {gates.length === 0 && <p className="text-sm text-muted-foreground">No phase gates seeded yet.</p>}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Milestones</CardTitle>
            </CardHeader>
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-sm min-w-[560px]">
                <thead>
                  <tr className="text-muted-foreground border-b border-border">
                    <th className="text-left p-4">Name</th>
                    <th className="text-right p-4">Due</th>
                    <th className="text-right p-4">Amount</th>
                    <th className="text-right p-4">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {project.milestones.map((m) => (
                    <tr key={m.id} className="border-b border-border/50">
                      <td className="p-4">{m.name}</td>
                      <td className="p-4 text-right">{m.due_date || "—"}</td>
                      <td className="p-4 text-right">{formatCurrency(m.amount)}</td>
                      <td className="p-4 text-right">
                        {!m.is_invoiced && m.amount > 0 && (
                          <Button size="sm" variant="outline" onClick={() => invoiceMilestone(m.id, m.name, m.amount)}>
                            Invoice
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "wbs" && (
        <div className="space-y-4">
          {can(Permission.TASKS_WRITE) && (
            <div className="grid gap-2 sm:grid-cols-6 border border-border rounded-lg p-3 bg-white">
              <input className="border rounded px-2 py-1.5 text-sm" placeholder="WBS" value={taskForm.wbs_code} onChange={(e) => setTaskForm({ ...taskForm, wbs_code: e.target.value })} />
              <input className="border rounded px-2 py-1.5 text-sm sm:col-span-2" placeholder="Title" value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} />
              <input type="date" className="border rounded px-2 py-1.5 text-sm" value={taskForm.start_date} onChange={(e) => setTaskForm({ ...taskForm, start_date: e.target.value })} />
              <input type="date" className="border rounded px-2 py-1.5 text-sm" value={taskForm.due_date} onChange={(e) => setTaskForm({ ...taskForm, due_date: e.target.value })} />
              <Button onClick={addTask}>Add task</Button>
            </div>
          )}
          <Card>
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-sm min-w-[720px]">
                <thead>
                  <tr className="text-muted-foreground border-b border-border bg-muted/40">
                    <th className="text-left p-3">WBS</th>
                    <th className="text-left p-3">Title</th>
                    <th className="text-left p-3">Dates</th>
                    <th className="text-right p-3">Progress</th>
                    <th className="text-right p-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedTasks.map((t) => (
                    <tr key={t.id} className="border-b border-border/50">
                      <td className="p-3 text-muted-foreground">{t.wbs_code || "—"}</td>
                      <td className="p-3 font-medium">{t.title}</td>
                      <td className="p-3 text-xs whitespace-nowrap">
                        {t.start_date || "—"} → {t.due_date || "—"}
                      </td>
                      <td className="p-3 text-right">
                        {can(Permission.TASKS_WRITE) ? (
                          <input
                            type="number"
                            className="w-16 border rounded px-1 py-0.5 text-right"
                            defaultValue={t.progress}
                            onBlur={(e) => patchTask(t.id, { progress: Number(e.target.value) })}
                          />
                        ) : (
                          `${t.progress}%`
                        )}
                      </td>
                      <td className="p-3 text-right capitalize">{t.status}</td>
                    </tr>
                  ))}
                  {sortedTasks.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-muted-foreground">
                        Empty WBS — seed the ICT template to start.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "gantt" && (
        <ProjectGantt projectId={id} tasks={tasks} links={links} onUpdated={load} editable={can(Permission.TASKS_WRITE)} />
      )}

      {tab === "resources" && (
        <div className="space-y-4">
          {can(Permission.RESOURCES_WRITE) && (
            <div className="flex flex-wrap gap-2 border border-border rounded-lg p-3 bg-white">
              <select className="border rounded px-2 py-1.5 text-sm" value={assignForm.resource_id} onChange={(e) => setAssignForm({ ...assignForm, resource_id: e.target.value })}>
                <option value="">Resource…</option>
                {resources.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
              <input className="border rounded px-2 py-1.5 text-sm w-24" value={assignForm.planned_hours} onChange={(e) => setAssignForm({ ...assignForm, planned_hours: e.target.value })} placeholder="Hours" />
              <input className="border rounded px-2 py-1.5 text-sm w-28" value={assignForm.planned_cost} onChange={(e) => setAssignForm({ ...assignForm, planned_cost: e.target.value })} placeholder="Cost" />
              <Button onClick={addAssignment}>Assign</Button>
            </div>
          )}
          <Card>
            <CardContent className="p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-muted-foreground border-b">
                    <th className="text-left p-3">Resource</th>
                    <th className="text-right p-3">Hours</th>
                    <th className="text-right p-3">Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {assignments.map((a) => (
                    <tr key={a.id} className="border-b border-border/50">
                      <td className="p-3">{resourceName[a.resource_id] || a.resource_id}</td>
                      <td className="p-3 text-right">{Number(a.planned_hours)}</td>
                      <td className="p-3 text-right">{formatCurrency(Number(a.planned_cost))}</td>
                    </tr>
                  ))}
                  {assignments.length === 0 && (
                    <tr>
                      <td colSpan={3} className="p-6 text-center text-muted-foreground">
                        No assignments.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "risks" && (
        <div className="space-y-4">
          <div className="flex gap-2 flex-wrap">
            {can(Permission.RISKS_WRITE) && (
              <>
                <input className="border rounded px-2 py-1.5 text-sm" placeholder="Risk title" value={riskForm.title} onChange={(e) => setRiskForm({ ...riskForm, title: e.target.value })} />
                <Button onClick={addRisk}>Add</Button>
                <Button variant="outline" onClick={detectRisks}>
                  AI detect slips
                </Button>
              </>
            )}
          </div>
          <Card>
            <CardContent className="divide-y">
              {risks.map((r) => (
                <div key={r.id} className="py-3">
                  <div className="flex justify-between gap-2">
                    <p className="font-medium text-sm">{r.title}</p>
                    <span className="text-xs capitalize text-muted-foreground">
                      {r.category} · {r.status} · {r.probability}×{r.impact}
                    </span>
                  </div>
                  {r.ai_narrative && <p className="text-xs text-muted-foreground mt-1">{r.ai_narrative}</p>}
                </div>
              ))}
              {risks.length === 0 && <p className="py-6 text-sm text-muted-foreground text-center">No risks.</p>}
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "contractors" && (
        <div className="space-y-4">
          {can(Permission.WORKORDERS_WRITE) && (
            <div className="grid gap-2 sm:grid-cols-5 border rounded-lg p-3 bg-white">
              <input className="border rounded px-2 py-1.5 text-sm" placeholder="Contractor" value={woForm.contractor_name} onChange={(e) => setWoForm({ ...woForm, contractor_name: e.target.value })} />
              <input className="border rounded px-2 py-1.5 text-sm" placeholder="PO #" value={woForm.po_number} onChange={(e) => setWoForm({ ...woForm, po_number: e.target.value })} />
              <input className="border rounded px-2 py-1.5 text-sm" placeholder="Amount" value={woForm.amount} onChange={(e) => setWoForm({ ...woForm, amount: e.target.value })} />
              <input className="border rounded px-2 py-1.5 text-sm" placeholder="Scope" value={woForm.scope} onChange={(e) => setWoForm({ ...woForm, scope: e.target.value })} />
              <Button onClick={addWo}>Issue WO</Button>
            </div>
          )}
          {can(Permission.CHANGEORDERS_WRITE) && (
            <div className="grid gap-2 sm:grid-cols-4 border rounded-lg p-3 bg-white">
              <input className="border rounded px-2 py-1.5 text-sm" placeholder="Change order title" value={coForm.title} onChange={(e) => setCoForm({ ...coForm, title: e.target.value })} />
              <input className="border rounded px-2 py-1.5 text-sm" placeholder="Cost Δ" value={coForm.amount_delta} onChange={(e) => setCoForm({ ...coForm, amount_delta: e.target.value })} />
              <input className="border rounded px-2 py-1.5 text-sm" placeholder="Days Δ" value={coForm.schedule_days_delta} onChange={(e) => setCoForm({ ...coForm, schedule_days_delta: e.target.value })} />
              <Button variant="outline" onClick={addCo}>
                Submit CO
              </Button>
            </div>
          )}
          <Card>
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-sm min-w-[480px]">
                <thead>
                  <tr className="text-muted-foreground border-b">
                    <th className="text-left p-4">Contractor</th>
                    <th className="text-left p-4">PO</th>
                    <th className="text-right p-4">Amount</th>
                    <th className="text-right p-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {workOrders.map((wo) => (
                    <tr key={wo.id} className="border-b border-border/50">
                      <td className="p-4">{wo.contractor_name}</td>
                      <td className="p-4">{wo.po_number || "—"}</td>
                      <td className="p-4 text-right">{formatCurrency(Number(wo.amount))}</td>
                      <td className="p-4 text-right capitalize">{wo.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "documents" && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Project Documents</CardTitle>
            <label className="cursor-pointer">
              <input
                type="file"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) uploadDoc(f);
                }}
              />
              <Button variant="outline" size="sm" disabled={uploading} type="button">
                <Upload size={14} className="mr-1" />
                {uploading ? "Uploading..." : "Upload"}
              </Button>
            </label>
          </CardHeader>
          <CardContent>
            {documents.length === 0 ? (
              <p className="text-muted-foreground text-sm py-4">No documents yet.</p>
            ) : (
              <ul className="divide-y divide-border">
                {documents.map((d) => (
                  <li key={d.id} className="py-3 flex justify-between items-center">
                    <div>
                      <p className="font-medium text-sm">{d.filename}</p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {d.doc_type} — {d.content_summary}
                      </p>
                    </div>
                    {d.file_url && (
                      <a href={`${API_URL}${d.file_url}`} target="_blank" rel="noopener noreferrer">
                        <Button size="sm" variant="ghost">
                          Open
                        </Button>
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      )}

      {tab === "finance" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Client Invoices</CardTitle>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-sm min-w-[480px]">
              <thead>
                <tr className="text-muted-foreground border-b">
                  <th className="text-left p-4">Invoice #</th>
                  <th className="text-left p-4">Date</th>
                  <th className="text-right p-4">Amount</th>
                  <th className="text-right p-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv.id} className="border-b border-border/50">
                    <td className="p-4">{inv.invoice_number}</td>
                    <td className="p-4">{inv.invoice_date}</td>
                    <td className="p-4 text-right">{formatCurrency(inv.total_amount)}</td>
                    <td className="p-4 text-right capitalize">{inv.status}</td>
                  </tr>
                ))}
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
