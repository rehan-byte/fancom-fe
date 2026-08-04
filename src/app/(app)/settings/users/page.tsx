"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { api } from "@/lib/api";
import { Permission } from "@/lib/permissions";
import { useAuth } from "@/contexts/AuthContext";
import { formatCurrency } from "@/lib/utils";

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

export default function UsersAdminPage() {
  const { can } = useAuth();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [roles, setRoles] = useState<RoleRow[]>([]);
  const [tab, setTab] = useState<"users" | "roles">("users");

  useEffect(() => {
    if (can(Permission.USERS_READ)) api<UserRow[]>("/api/v1/admin/users").then(setUsers).catch(console.error);
    if (can(Permission.ROLES_READ)) api<RoleRow[]>("/api/v1/admin/roles").then(setRoles).catch(console.error);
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

  return (
    <ProtectedRoute permissions={[Permission.USERS_READ]}>
      <div className="p-8">
        <h1 className="text-2xl font-bold mb-2">Users & Roles</h1>
        <p className="text-slate-400 text-sm mb-8">Manage access control and role assignments</p>

        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setTab("users")}
            className={`px-4 py-2 rounded-lg text-sm ${tab === "users" ? "bg-blue-600 text-white" : "bg-slate-800 text-slate-300"}`}
          >
            Users
          </button>
          <button
            onClick={() => setTab("roles")}
            className={`px-4 py-2 rounded-lg text-sm ${tab === "roles" ? "bg-blue-600 text-white" : "bg-slate-800 text-slate-300"}`}
          >
            Roles & Permissions
          </button>
        </div>

        {tab === "users" && (
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-slate-400 border-b border-border">
                  <th className="text-left p-4">Name</th>
                  <th className="text-left p-4">Email</th>
                  <th className="text-left p-4">Role</th>
                  <th className="text-left p-4">Status</th>
                  <th className="text-right p-4">Permissions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-border/50">
                    <td className="p-4">{u.name}</td>
                    <td className="p-4 text-slate-400">{u.email}</td>
                    <td className="p-4">
                      {can(Permission.USERS_MANAGE) ? (
                        <select
                          value={u.role}
                          onChange={(e) => changeRole(u.id, e.target.value)}
                          className="bg-slate-800 border border-border rounded px-2 py-1 text-sm"
                        >
                          <option value="owner">Owner</option>
                          <option value="admin">Admin</option>
                          <option value="staff">Staff</option>
                          <option value="viewer">Viewer</option>
                        </select>
                      ) : (
                        <span className="capitalize">{u.role}</span>
                      )}
                    </td>
                    <td className="p-4">
                      {can(Permission.USERS_MANAGE) ? (
                        <button
                          onClick={() => toggleActive(u.id, !u.is_active)}
                          className={`text-xs px-2 py-0.5 rounded-full ${u.is_active ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}`}
                        >
                          {u.is_active ? "Active" : "Inactive"}
                        </button>
                      ) : (
                        u.is_active ? "Active" : "Inactive"
                      )}
                    </td>
                    <td className="p-4 text-right text-xs text-slate-500">{u.permissions.length} granted</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "roles" && (
          <div className="grid gap-4">
            {roles.map((role) => (
              <div key={role.id} className="bg-card border border-border rounded-xl p-6">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-semibold capitalize">{role.name}</h3>
                    <p className="text-sm text-slate-400">{role.description}</p>
                  </div>
                  {role.is_system && (
                    <span className="text-xs bg-slate-700 px-2 py-0.5 rounded">System Role</span>
                  )}
                </div>
                <div className="flex flex-wrap gap-1">
                  {role.permissions.map((p) => (
                    <span key={p} className="text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded">
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
