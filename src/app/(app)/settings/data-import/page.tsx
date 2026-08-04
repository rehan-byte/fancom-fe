"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getToken } from "@/lib/api";
import { API_URL } from "@/lib/api";
import { Upload, FileSpreadsheet, CheckCircle, AlertCircle } from "lucide-react";

interface ImportResult {
  file_type: string;
  filename: string;
  clients: number;
  projects: number;
  invoices: number;
  milestones: number;
  errors: string[];
}

export default function DataImportPage() {
  const router = useRouter();
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [results, setResults] = useState<ImportResult[]>([]);
  const [error, setError] = useState("");

  const uploadFile = useCallback(async (file: File) => {
    if (!file.name.match(/\.xlsx?$/i)) {
      setError("Only Excel (.xlsx) files are supported");
      return;
    }
    setUploading(true);
    setError("");
    const token = getToken();
    const form = new FormData();
    form.append("file", file);
    try {
      const res = await fetch(`${API_URL}/api/v1/admin/import/excel`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: form,
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: res.statusText }));
        throw new Error(err.detail || "Upload failed");
      }
      const data: ImportResult = await res.json();
      setResults((prev) => [data, ...prev]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }, []);

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) uploadFile(file);
  }

  function onFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) uploadFile(file);
  }

  return (
    <div>
      <PageHeader
        title="Data Import"
        description="Upload AR Reports or project tracking Excel files to populate the dashboard."
      />

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileSpreadsheet size={18} />
            Import Excel Files
          </CardTitle>
          <CardDescription>
            Supported: AR Reports master sheet, Invoice tracking sheets from Blue Folder projects.
            Duplicate invoices are skipped automatically.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
              dragging ? "border-primary bg-blue-50" : "border-border bg-muted/30"
            }`}
          >
            <Upload className="mx-auto h-10 w-10 text-muted-foreground mb-4" />
            <p className="text-sm font-medium text-foreground mb-1">
              Drag and drop your Excel file here
            </p>
            <p className="text-xs text-muted-foreground mb-4">or click to browse</p>
            <label className="cursor-pointer">
              <input type="file" accept=".xlsx,.xls" className="hidden" onChange={onFileSelect} disabled={uploading} />
              <Button variant="outline" disabled={uploading} type="button">
                {uploading ? "Importing..." : "Choose file"}
              </Button>
            </label>
          </div>
          {error && (
            <p className="text-sm text-danger mt-4 flex items-center gap-2">
              <AlertCircle size={16} /> {error}
            </p>
          )}
        </CardContent>
      </Card>

      {results.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Import Results</CardTitle>
            <Button size="sm" onClick={() => router.push("/dashboard")}>
              View Dashboard →
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {results.map((r, i) => (
              <div key={i} className="flex items-start gap-3 p-4 rounded-lg border border-border bg-white">
                <CheckCircle size={18} className="text-success mt-0.5 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium text-sm truncate">{r.filename}</p>
                    <Badge variant="info">{r.file_type.replace("_", " ")}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {r.clients} clients · {r.projects} projects · {r.invoices} invoices imported
                  </p>
                  {r.errors.length > 0 && (
                    <p className="text-xs text-danger mt-1">{r.errors.join(", ")}</p>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
