"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { PageHeader } from "@/components/layout/PageHeader";
import { TableCard } from "@/components/layout/DataTable";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { api } from "@/lib/api";
import { Permission } from "@/lib/permissions";
import { useAuth } from "@/contexts/AuthContext";

interface UserRow {
  id: string;
  email: string;
  name: string;
  role: string;
  is_active: boolean;
  permissions: string[];
  last_login_at: string | null;
}

interface RoleRow {
  id: string;
  code: string;
  name: string;
  description: string | null;
  is_system: boolean;
  permissions: string[];
}

interface AzureMapping {
  id: string;
  azure_group_id: string;
  azure_group_name: string | null;
  role_code: string;
  is_active: boolean;
}

const ROLE_OPTIONS = [
  { value: "owner", label: "Owner" },
  { value: "admin", label: "Admin" },
  { value: "project_manager", label: "Project Manager" },
  { value: "finance", label: "Finance" },
  { value: "staff", label: "Staff" },
  { value: "contractor", label: "Contractor" },
  { value: "viewer", label: "Viewer" },
];

export default function UsersAdminPage() {
  const { can } = useAuth();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [roles, setRoles] = useState<RoleRow[]>([]);
  const [mappings, setMappings] = useState<AzureMapping[]>([]);
  const [tab, setTab] = useState<"users" | "roles" | "azure">("users");
  const [azureForm, setAzureForm] = useState({
    azure_group_id: "",
    azure_group_name: "",
    role_code: "project_manager",
  });

  useEffect(() => {
    if (can(Permission.USERS_READ)) api<UserRow[]>("/api/v1/admin/users").then(setUsers).catch(console.error);
    if (can(Permission.ROLES_READ)) {
      api<RoleRow[]>("/api/v1/admin/roles").then(setRoles).catch(console.error);
      api<AzureMapping[]>("/api/v1/admin/azure-group-mappings").then(setMappings).catch(() => setMappings([]));
    }
  }, [can]);

  async function changeRole(userId: string, role: string) {
    await api(`/api/v1/admin/users/${userId}/role`, {
      method: "PATCH",
      body: JSON.stringify({ role }),
    });
    const updated = await api<UserRow[]>("/api/v1/admin/users");
    setUsers(updated);
  }

  async function toggleActive(userId: string, is_active: boolean) {
    await api(`/api/v1/admin/users/${userId}/active?is_active=${is_active}`, { method: "PATCH" });
    const updated = await api<UserRow[]>("/api/v1/admin/users");
    setUsers(updated);
  }

  async function saveAzureMapping() {
    if (!azureForm.azure_group_id) return;
    await api("/api/v1/admin/azure-group-mappings", {
      method: "POST",
      body: JSON.stringify(azureForm),
    });
    setAzureForm({ azure_group_id: "", azure_group_name: "", role_code: "project_manager" });
    const updated = await api<AzureMapping[]>("/api/v1/admin/azure-group-mappings");
    setMappings(updated);
  }

  return (
    <ProtectedRoute permissions={[Permission.USERS_READ]}>
      <div>
        <PageHeader title="Users & Roles" description="Manage access control, roles, and Azure AD group mapping" />

        <div className="flex flex-wrap gap-2 mb-6">
          <Button variant={tab === "users" ? "default" : "outline"} size="sm" onClick={() => setTab("users")}>
            Users
          </Button>
          <Button variant={tab === "roles" ? "default" : "outline"} size="sm" onClick={() => setTab("roles")}>
            Roles & Permissions
          </Button>
          <Button variant={tab === "azure" ? "default" : "outline"} size="sm" onClick={() => setTab("azure")}>
            Azure AD mapping
          </Button>
        </div>

        {tab === "users" && (
          <TableCard>
            <table className="w-full text-sm min-w-[720px]">
              <thead>
                <tr className="text-muted-foreground border-b border-border bg-muted/40">
                  <th className="text-left p-4 font-medium">Name</th>
                  <th className="text-left p-4 font-medium">Email</th>
                  <th className="text-left p-4 font-medium">Role</th>
                  <th className="text-left p-4 font-medium">Status</th>
                  <th className="text-right p-4 font-medium">Permissions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-border/50">
                    <td className="p-4">{u.name}</td>
                    <td className="p-4 text-muted-foreground">{u.email}</td>
                    <td className="p-4">
                      {can(Permission.USERS_MANAGE) ? (
                        <select
                          value={u.role}
                          onChange={(e) => changeRole(u.id, e.target.value)}
                          className="bg-white border border-border rounded px-2 py-1 text-sm"
                        >
                          {ROLE_OPTIONS.map((r) => (
                            <option key={r.value} value={r.value}>
                              {r.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="capitalize">{u.role.replaceAll("_", " ")}</span>
                      )}
                    </td>
                    <td className="p-4">
                      {can(Permission.USERS_MANAGE) ? (
                        <button onClick={() => toggleActive(u.id, !u.is_active)}>
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full ${
                              u.is_active
                                ? "bg-green-50 text-green-700 border border-green-200"
                                : "bg-red-50 text-red-700 border border-red-200"
                            }`}
                          >
                            {u.is_active ? "Active" : "Inactive"}
                          </span>
                        </button>
                      ) : u.is_active ? (
                        "Active"
                      ) : (
                        "Inactive"
                      )}
                    </td>
                    <td className="p-4 text-right text-xs text-muted-foreground">
                      {u.permissions.length} granted
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableCard>
        )}

        {tab === "roles" && (
          <div className="grid gap-4">
            {roles.map((role) => (
              <Card key={role.id}>
                <CardContent className="p-6">
                  <div className="flex justify-between items-start gap-4 mb-3">
                    <div className="min-w-0">
                      <h3 className="font-semibold capitalize">{role.name}</h3>
                      <p className="text-sm text-muted-foreground">{role.description}</p>
                    </div>
                    {role.is_system && (
                      <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded shrink-0">
                        System Role
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {role.permissions.map((p) => (
                      <span key={p} className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded">
                        {p}
                      </span>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {tab === "azure" && (
          <div className="space-y-4">
            {can(Permission.ROLES_MANAGE) && (
              <div className="border border-border rounded-lg p-4 bg-white grid gap-3 sm:grid-cols-4">
                <input
                  className="border border-border rounded px-2 py-2 text-sm"
                  placeholder="Azure group ID (OID)"
                  value={azureForm.azure_group_id}
                  onChange={(e) => setAzureForm({ ...azureForm, azure_group_id: e.target.value })}
                />
                <input
                  className="border border-border rounded px-2 py-2 text-sm"
                  placeholder="Group display name"
                  value={azureForm.azure_group_name}
                  onChange={(e) => setAzureForm({ ...azureForm, azure_group_name: e.target.value })}
                />
                <select
                  className="border border-border rounded px-2 py-2 text-sm"
                  value={azureForm.role_code}
                  onChange={(e) => setAzureForm({ ...azureForm, role_code: e.target.value })}
                >
                  {ROLE_OPTIONS.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
                <Button onClick={saveAzureMapping}>Save mapping</Button>
              </div>
            )}
            <TableCard>
              <table className="w-full text-sm min-w-[640px]">
                <thead>
                  <tr className="text-muted-foreground border-b border-border bg-muted/40">
                    <th className="text-left p-4 font-medium">Group</th>
                    <th className="text-left p-4 font-medium">Azure ID</th>
                    <th className="text-left p-4 font-medium">Maps to role</th>
                    <th className="text-right p-4 font-medium">Active</th>
                  </tr>
                </thead>
                <tbody>
                  {mappings.map((m) => (
                    <tr key={m.id} className="border-b border-border/50">
                      <td className="p-4">{m.azure_group_name || "—"}</td>
                      <td className="p-4 font-mono text-xs">{m.azure_group_id}</td>
                      <td className="p-4 capitalize">{m.role_code.replaceAll("_", " ")}</td>
                      <td className="p-4 text-right">{m.is_active ? "Yes" : "No"}</td>
                    </tr>
                  ))}
                  {mappings.length === 0 && (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-muted-foreground">
                        No Azure AD group → role mappings yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </TableCard>
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
