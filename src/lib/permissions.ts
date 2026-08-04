// Mirror of backend Permission enum (company-manager-api/modules/rbac/permissions.py).
// Keep in sync when adding new API permissions — do not import backend code.
export const Permission = {
  DASHBOARD_READ: "dashboard:read",
  PROJECTS_READ: "projects:read",
  PROJECTS_INTAKE: "projects:intake",
  PROJECTS_CREATE: "projects:create",
  FINANCE_READ: "finance:read",
  FINANCE_AR_READ: "finance:ar:read",
  FINANCE_AP_READ: "finance:ap:read",
  FINANCE_INVOICES_CREATE: "finance:invoices:create",
  FINANCE_PAYMENTS_RECORD: "finance:payments:record",
  PROPOSALS_READ: "proposals:read",
  PROPOSALS_CREATE: "proposals:create",
  CONTRACTORS_READ: "contractors:read",
  AGENTS_READ: "agents:read",
  AGENTS_APPROVE: "agents:approve",
  AGENTS_RUN: "agents:run",
  AGENTS_CHAT: "agents:chat",
  INTEGRATIONS_READ: "integrations:read",
  INTEGRATIONS_MANAGE: "integrations:manage",
  USERS_READ: "users:read",
  USERS_MANAGE: "users:manage",
  ROLES_READ: "roles:read",
  ROLES_MANAGE: "roles:manage",
  AUDIT_READ: "audit:read",
  SETTINGS_READ: "settings:read",
  SETTINGS_WRITE: "settings:write",
  TASKS_READ: "tasks:read",
} as const;

export type PermissionCode = (typeof Permission)[keyof typeof Permission];

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: string;
  is_active: boolean;
  permissions: string[];
}

export function hasPermission(user: AuthUser | null, permission: string): boolean {
  if (!user) return false;
  return user.permissions.includes(permission);
}

export function hasAnyPermission(user: AuthUser | null, permissions: string[]): boolean {
  if (!user) return false;
  return permissions.some((p) => user.permissions.includes(p));
}

export function hasRole(user: AuthUser | null, ...roles: string[]): boolean {
  if (!user) return false;
  return roles.includes(user.role);
}
