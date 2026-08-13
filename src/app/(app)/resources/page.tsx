"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { PageHeader } from "@/components/layout/PageHeader";
import { TableCard } from "@/components/layout/DataTable";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import { Permission } from "@/lib/permissions";
import { useAuth } from "@/contexts/AuthContext";

interface Resource {
  id: string;
  name: string;
  resource_type: string;
  company_name: string | null;
  role_title: string | null;
  hourly_rate: number;
  is_active: boolean;
}

export default function ResourcesPage() {
  const { can } = useAuth();
  const [resources, setResources] = useState<Resource[]>([]);
  const [form, setForm] = useState({
    name: "",
    resource_type: "internal",
    company_name: "",
    role_title: "",
    hourly_rate: "0",
  });

  const load = () => api<Resource[]>("/api/v1/resources").then(setResources).catch(console.error);
  useEffect(() => {
    load();
  }, []);

  async function createResource() {
    if (!form.name) return;
    await api("/api/v1/resources", {
      method: "POST",
      body: JSON.stringify({
        ...form,
        hourly_rate: Number(form.hourly_rate),
        company_name: form.company_name || null,
        role_title: form.role_title || null,
      }),
    });
    setForm({ name: "", resource_type: "internal", company_name: "", role_title: "", hourly_rate: "0" });
    load();
  }

  return (
    <ProtectedRoute permissions={[Permission.RESOURCES_READ]}>
      <div>
        <PageHeader title="Resources" description="Internal staff and contractor organizations" />

        {can(Permission.RESOURCES_WRITE) && (
          <div className="border border-border rounded-lg p-4 mb-6 bg-white grid gap-3 sm:grid-cols-5">
            <input
              className="border border-border rounded px-2 py-2 text-sm"
              placeholder="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <select
              className="border border-border rounded px-2 py-2 text-sm"
              value={form.resource_type}
              onChange={(e) => setForm({ ...form, resource_type: e.target.value })}
            >
              <option value="internal">Internal</option>
              <option value="contractor">Contractor</option>
            </select>
            <input
              className="border border-border rounded px-2 py-2 text-sm"
              placeholder="Company"
              value={form.company_name}
              onChange={(e) => setForm({ ...form, company_name: e.target.value })}
            />
            <input
              className="border border-border rounded px-2 py-2 text-sm"
              placeholder="Rate $/hr"
              value={form.hourly_rate}
              onChange={(e) => setForm({ ...form, hourly_rate: e.target.value })}
            />
            <Button onClick={createResource}>Add resource</Button>
          </div>
        )}

        <TableCard>
          <table className="w-full text-sm min-w-[640px]">
            <thead>
              <tr className="text-muted-foreground border-b border-border bg-muted/40">
                <th className="text-left p-4 font-medium">Name</th>
                <th className="text-left p-4 font-medium">Type</th>
                <th className="text-left p-4 font-medium">Company</th>
                <th className="text-right p-4 font-medium">Rate</th>
              </tr>
            </thead>
            <tbody>
              {resources.map((r) => (
                <tr key={r.id} className="border-b border-border/50">
                  <td className="p-4 font-medium">{r.name}</td>
                  <td className="p-4 capitalize">{r.resource_type}</td>
                  <td className="p-4">{r.company_name || "—"}</td>
                  <td className="p-4 text-right tabular-nums">{formatCurrency(Number(r.hourly_rate))}/hr</td>
                </tr>
              ))}
              {resources.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-muted-foreground">
                    No resources yet.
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
