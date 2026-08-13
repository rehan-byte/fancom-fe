// Mirror of backend Permission enum (company-manager-api/modules/rbac/permissions.py).
export const Permission = {
  DASHBOARD_READ: "dashboard:read",
  DASHBOARD_EXPORT: "dashboard:export",
  PORTFOLIO_READ: "portfolio:read",
  PROJECTS_READ: "projects:read",
  PROJECTS_CREATE: "projects:create",
  PROJECTS_UPDATE: "projects:update",
  PROJECTS_DELETE: "projects:delete",
  PROJECTS_INTAKE: "projects:intake",
  FINANCE_READ: "finance:read",
  FINANCE_WRITE: "finance:write",
  FINANCE_AR_READ: "finance:ar:read",
  FINANCE_AP_READ: "finance:ap:read",
  FINANCE_INVOICES_CREATE: "finance:invoices:create",
  FINANCE_PAYMENTS_RECORD: "finance:payments:record",
  PROPOSALS_READ: "proposals:read",
  PROPOSALS_CREATE: "proposals:create",
  PROPOSALS_UPDATE: "proposals:update",
  CONTRACTORS_READ: "contractors:read",
  CONTRACTORS_WRITE: "contractors:write",
  CONTRACTORS_PORTAL: "contractors:portal",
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
  DOCUMENTS_READ: "documents:read",
  DOCUMENTS_SEARCH: "documents:search",
  DOCUMENTS_WRITE: "documents:write",
  TASKS_READ: "tasks:read",
  TASKS_WRITE: "tasks:write",
  TIMESHEETS_READ: "timesheets:read",
  TIMESHEETS_WRITE: "timesheets:write",
  WORKORDERS_READ: "workorders:read",
  WORKORDERS_WRITE: "workorders:write",
  RISKS_READ: "risks:read",
  RISKS_WRITE: "risks:write",
  RESOURCES_READ: "resources:read",
  RESOURCES_WRITE: "resources:write",
  CHANGEORDERS_READ: "changeorders:read",
  CHANGEORDERS_WRITE: "changeorders:write",
  SETTINGS_READ: "settings:read",
  SETTINGS_WRITE: "settings:write",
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
