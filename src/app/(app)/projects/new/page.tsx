"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { api, API_URL, getToken } from "@/lib/api";
import { Permission } from "@/lib/permissions";
import {
  Plus,
  Trash2,
  Upload,
  FileText,
  FolderOpen,
  CheckCircle,
  AlertCircle,
  Sparkles,
} from "lucide-react";

interface MilestoneRow {
  name: string;
  due_date: string;
  amount: string;
  billing_trigger: string;
}

interface ExtractedField {
  value: string | number | null;
  confidence: string;
  source: string;
}

interface ExtractResult {
  fields: Record<string, ExtractedField>;
  source_filename?: string;
  source_type: string;
  notes: string[];
  missing_required: string[];
  completeness_percent: number;
}

interface SampleFolder {
  id: string;
  folder_name: string;
  has_tracking_sheet: boolean;
  has_contract_pdf: boolean;
  preview?: ExtractResult;
}

const EMPTY_FORM = {
  client_name: "",
  fancom_project_number: "",
  client_project_number: "",
  purchase_order_number: "",
  name: "",
  start_date: "",
  estimated_finish_date: "",
  contract_value: "",
  disbursements: "0",
  holdback_percent: "0",
  payment_terms_days: "45",
  responsible_contact_name: "",
  responsible_contact_email: "",
  billing_contact_email: "",
  notes: "",
  create_sharepoint_folder: true,
  create_qbo_customer: true,
};

const FIELD_LABELS: Record<string, string> = {
  client_name: "Client Name",
  fancom_project_number: "Fancom Project Number",
  name: "Project Name",
  purchase_order_number: "Purchase Order",
  contract_value: "Contract Value",
  disbursements: "Disbursements",
  responsible_contact_name: "Responsible Contact",
};

export default function NewProjectPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const proposalId = searchParams.get("proposalId");
  const [loading, setLoading] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [milestones, setMilestones] = useState<MilestoneRow[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [extractResult, setExtractResult] = useState<ExtractResult | null>(null);
  const [sampleFolders, setSampleFolders] = useState<SampleFolder[]>([]);
  const [uploadError, setUploadError] = useState("");

  useEffect(() => {
    api<SampleFolder[]>("/api/v1/projects/intake/sample-folders")
      .then(setSampleFolders)
      .catch(() => setSampleFolders([]));
  }, []);

  useEffect(() => {
    if (!proposalId) return;
    api<{
      title: string;
      value: number;
      client_name: string | null;
      fancom_project_number: string | null;
      status: string;
    }>(`/api/v1/proposals/${proposalId}`)
      .then((p) => {
        setForm((prev) => ({
          ...prev,
          name: p.title,
          client_name: p.client_name || "",
          fancom_project_number: p.fancom_project_number || "",
          contract_value: String(p.value || ""),
        }));
        setExtractResult({
          fields: {},
          source_type: "won_proposal",
          notes: [`Pre-filled from won proposal (${p.fancom_project_number})`],
          missing_required: [],
          completeness_percent: 75,
          source_filename: p.title,
        });
      })
      .catch(console.error);
  }, [proposalId]);

  function update(field: string, value: string | boolean) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function applyExtracted(data: ExtractResult) {
    setExtractResult(data);
    setForm((prev) => {
      const next = { ...prev };
      for (const [key, field] of Object.entries(data.fields)) {
        if (field.value !== null && field.value !== undefined && key in next) {
          (next as Record<string, string | boolean>)[key] = String(field.value);
        }
      }
      return next;
    });
  }

  const uploadFile = useCallback(async (file: File) => {
    if (!file.name.match(/\.(pdf|xlsx?)$/i)) {
      setUploadError("Upload a PDF contract or Invoice tracking sheet (.xlsx)");
      return;
    }
    setExtracting(true);
    setUploadError("");
    const token = getToken();
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await fetch(`${API_URL}/api/v1/projects/intake/extract`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: res.statusText }));
        throw new Error(err.detail || "Extraction failed");
      }
      const data: ExtractResult = await res.json();
      applyExtracted(data);
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setExtracting(false);
    }
  }, []);

  async function loadSampleFolder(folderId: string) {
    setExtracting(true);
    setUploadError("");
    try {
      const data = await api<ExtractResult>(
        `/api/v1/projects/intake/extract-from-folder/${encodeURIComponent(folderId)}`,
        { method: "POST" }
      );
      applyExtracted(data);
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : "Failed to load sample folder");
    } finally {
      setExtracting(false);
    }
  }

  function addMilestone() {
    setMilestones((m) => [...m, { name: "", due_date: "", amount: "", billing_trigger: "" }]);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const project = await api<{ id: string }>("/api/v1/projects/intake", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          contract_value: parseFloat(form.contract_value),
          disbursements: parseFloat(form.disbursements),
          holdback_percent: parseFloat(form.holdback_percent),
          payment_terms_days: parseInt(form.payment_terms_days),
          start_date: form.start_date || null,
          estimated_finish_date: form.estimated_finish_date || null,
          milestones: milestones
            .filter((m) => m.name)
            .map((m, i) => ({
              name: m.name,
              due_date: m.due_date || null,
              amount: parseFloat(m.amount) || 0,
              billing_trigger: m.billing_trigger || null,
              sort_order: i,
            })),
        }),
      });
      router.push(`/projects/${project.id}`);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to create project");
    } finally {
      setLoading(false);
    }
  }

  const fields = [
    { key: "client_name", label: "Client Name", required: true },
    { key: "fancom_project_number", label: "Fancom Project Number (e.g. FNI1903)", required: true },
    { key: "name", label: "Project Name", required: true },
    { key: "client_project_number", label: "Client Project Number" },
    { key: "purchase_order_number", label: "Purchase Order Number" },
    { key: "start_date", label: "Start Date", type: "date" },
    { key: "estimated_finish_date", label: "Estimated Finish Date", type: "date" },
    { key: "contract_value", label: "Contract Value ($)", type: "number", required: true },
    { key: "disbursements", label: "Disbursements ($)", type: "number" },
    { key: "holdback_percent", label: "Holdback %", type: "number" },
    { key: "payment_terms_days", label: "Payment Terms (days)", type: "number" },
    { key: "responsible_contact_name", label: "Responsible Contact" },
    { key: "responsible_contact_email", label: "Responsible Contact Email", type: "email" },
    { key: "billing_contact_email", label: "Billing Contact Email", type: "email" },
  ];

  return (
    <ProtectedRoute permissions={[Permission.PROJECTS_INTAKE]}>
      <div className="max-w-4xl">
        <PageHeader
          title="Project Intake"
          description={
            proposalId
              ? "Complete intake for a won proposal — upload PO/contract or confirm details below."
              : "Upload a contract PDF or tracking sheet to pre-fill intake, or enter details manually."
          }
        />

        <div className="space-y-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Upload size={18} />
                Upload project document
              </CardTitle>
              <CardDescription>
                PDF contract, proposal, or Invoice tracking sheet (.xlsx). We extract client, project
                number, PO, and contract value when available.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  const file = e.dataTransfer.files[0];
                  if (file) uploadFile(file);
                }}
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                  dragging ? "border-primary bg-primary/5" : "border-border"
                }`}
              >
                <FileText className="mx-auto mb-3 text-muted-foreground" size={32} />
                <p className="text-sm text-muted-foreground mb-3">
                  Drag & drop PDF or Excel here, or browse
                </p>
                <label className="inline-block cursor-pointer">
                  <input
                    type="file"
                    accept=".pdf,.xlsx,.xls"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) uploadFile(file);
                    }}
                  />
                  <Button type="button" variant="outline" disabled={extracting}>
                    {extracting ? "Extracting..." : "Choose file"}
                  </Button>
                </label>
              </div>
              {uploadError && (
                <p className="text-sm text-destructive mt-3 flex items-center gap-1">
                  <AlertCircle size={14} /> {uploadError}
                </p>
              )}
            </CardContent>
          </Card>

          {sampleFolders.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <FolderOpen size={18} />
                  Sample Blue Folder projects
                </CardTitle>
                <CardDescription>
                  Load intake data from existing project folders (Marmora School, B&amp;M Heatmapping).
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2">
                {sampleFolders.map((folder) => (
                  <div
                    key={folder.id}
                    className="border border-border rounded-lg p-4 flex flex-col gap-2"
                  >
                    <p className="font-medium text-sm">{folder.folder_name}</p>
                    <div className="flex flex-wrap gap-1">
                      {folder.has_tracking_sheet && (
                        <Badge variant="secondary">Tracking sheet</Badge>
                      )}
                      {folder.has_contract_pdf && <Badge variant="secondary">Contract PDF</Badge>}
                      {folder.preview && (
                        <Badge
                          variant={folder.preview.completeness_percent >= 75 ? "default" : "outline"}
                        >
                          {folder.preview.completeness_percent}% intake ready
                        </Badge>
                      )}
                    </div>
                    {folder.preview?.fields.name && (
                      <p className="text-xs text-muted-foreground">
                        {String(folder.preview.fields.name.value)}
                      </p>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={extracting}
                      onClick={() => loadSampleFolder(folder.id)}
                      className="mt-auto w-fit"
                    >
                      <Sparkles size={14} className="mr-1" />
                      Load into form
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {extractResult && (
            <Card className="border-primary/30 bg-primary/5">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <CheckCircle size={18} className="text-primary" />
                  Extracted from {extractResult.source_filename || extractResult.source_type}
                </CardTitle>
                <CardDescription>
                  {extractResult.completeness_percent}% of required fields found — review and edit
                  below before creating the project.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                  {Object.entries(extractResult.fields).map(([key, field]) => (
                    <div key={key} className="flex justify-between gap-2 border-b border-border/50 pb-1">
                      <span className="text-muted-foreground">{FIELD_LABELS[key] || key}</span>
                      <span className="font-medium truncate">{String(field.value)}</span>
                    </div>
                  ))}
                </div>
                {extractResult.missing_required.length > 0 && (
                  <p className="text-xs text-amber-600 dark:text-amber-400">
                    Still needed: {extractResult.missing_required.join(", ")}
                  </p>
                )}
                {extractResult.notes.map((note, i) => (
                  <p key={i} className="text-xs text-muted-foreground mt-1">
                    {note}
                  </p>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Project details</CardTitle>
            <CardDescription>
              Confirm or complete fields, then create the project (SharePoint folder + QBO customer).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="space-y-4">
              {fields.map(({ key, label, type = "text", required }) => (
                <div key={key}>
                  <label className="block text-sm text-muted-foreground mb-1">
                    {label} {required && <span className="text-destructive">*</span>}
                  </label>
                  <input
                    type={type}
                    required={required}
                    value={form[key as keyof typeof form] as string}
                    onChange={(e) => update(key, e.target.value)}
                    className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>
              ))}

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm text-muted-foreground">Milestone Schedule</label>
                  <button
                    type="button"
                    onClick={addMilestone}
                    className="text-primary text-sm flex items-center gap-1"
                  >
                    <Plus size={14} /> Add Milestone
                  </button>
                </div>
                {milestones.map((m, i) => (
                  <div key={i} className="grid grid-cols-4 gap-2 mb-2">
                    <input
                      placeholder="Name"
                      value={m.name}
                      onChange={(e) => {
                        const next = [...milestones];
                        next[i].name = e.target.value;
                        setMilestones(next);
                      }}
                      className="bg-background border border-border rounded px-2 py-1 text-sm"
                    />
                    <input
                      type="date"
                      value={m.due_date}
                      onChange={(e) => {
                        const next = [...milestones];
                        next[i].due_date = e.target.value;
                        setMilestones(next);
                      }}
                      className="bg-background border border-border rounded px-2 py-1 text-sm"
                    />
                    <input
                      placeholder="Amount"
                      type="number"
                      value={m.amount}
                      onChange={(e) => {
                        const next = [...milestones];
                        next[i].amount = e.target.value;
                        setMilestones(next);
                      }}
                      className="bg-background border border-border rounded px-2 py-1 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setMilestones(milestones.filter((_, j) => j !== i))}
                      className="text-destructive"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-sm text-muted-foreground mb-1">Notes</label>
                <textarea
                  value={form.notes}
                  onChange={(e) => update("notes", e.target.value)}
                  rows={3}
                  className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form.create_sharepoint_folder}
                    onChange={(e) => update("create_sharepoint_folder", e.target.checked)}
                  />
                  Create SharePoint folder
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form.create_qbo_customer}
                    onChange={(e) => update("create_qbo_customer", e.target.checked)}
                  />
                  Create QBO customer
                </label>
              </div>
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Creating..." : "Create Project"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
