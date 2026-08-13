"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FolderKanban,
  FileText,
  Users,
  Bot,
  MessageSquare,
  Settings,
  Shield,
  Receipt,
  CreditCard,
  Briefcase,
  Database,
  GanttChart,
  AlertTriangle,
  HardHat,
  ClipboardList,
  Layers,
  Clock,
} from "lucide-react";
import { FancomLogo } from "@/components/brand/FancomLogo";
import { Permission, type PermissionCode } from "@/lib/permissions";
import { Can } from "@/components/Can";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string; icon: React.ElementType; permission: PermissionCode };

const navGroups: { label: string; items: NavItem[] }[] = [
  {
    label: "Overview",
    items: [
      { href: "/portfolio", label: "Portfolio", icon: Layers, permission: Permission.PORTFOLIO_READ },
      { href: "/dashboard", label: "Finance Dashboard", icon: LayoutDashboard, permission: Permission.DASHBOARD_READ },
    ],
  },
  {
    label: "Work",
    items: [
      { href: "/projects", label: "Projects", icon: FolderKanban, permission: Permission.PROJECTS_READ },
      { href: "/my-tasks", label: "My Tasks", icon: ClipboardList, permission: Permission.TASKS_READ },
      { href: "/proposals", label: "Proposals", icon: Briefcase, permission: Permission.PROPOSALS_READ },
    ],
  },
  {
    label: "Delivery",
    items: [
      { href: "/schedule", label: "Schedule", icon: GanttChart, permission: Permission.TASKS_READ },
      { href: "/resources", label: "Resources", icon: Users, permission: Permission.RESOURCES_READ },
      { href: "/risks", label: "Risks", icon: AlertTriangle, permission: Permission.RISKS_READ },
      { href: "/change-orders", label: "Change Orders", icon: FileText, permission: Permission.CHANGEORDERS_READ },
      { href: "/timesheets", label: "Timesheets", icon: Clock, permission: Permission.TIMESHEETS_READ },
    ],
  },
  {
    label: "Contractors",
    items: [
      { href: "/work-orders", label: "Work Orders", icon: HardHat, permission: Permission.WORKORDERS_READ },
      { href: "/contractors", label: "Invoices", icon: Users, permission: Permission.CONTRACTORS_READ },
      { href: "/contractor-portal", label: "Contractor Portal", icon: HardHat, permission: Permission.CONTRACTORS_PORTAL },
    ],
  },
  {
    label: "Finance",
    items: [
      { href: "/finance/ar", label: "Accounts Receivable", icon: FileText, permission: Permission.FINANCE_AR_READ },
      { href: "/finance/ap", label: "Accounts Payable", icon: CreditCard, permission: Permission.FINANCE_AP_READ },
      { href: "/invoices", label: "Invoices", icon: Receipt, permission: Permission.FINANCE_READ },
    ],
  },
  {
    label: "AI",
    items: [
      { href: "/agents/inbox", label: "AI Inbox", icon: Bot, permission: Permission.AGENTS_READ },
      { href: "/chat", label: "Copilot", icon: MessageSquare, permission: Permission.AGENTS_CHAT },
    ],
  },
  {
    label: "Admin",
    items: [
      { href: "/settings/integrations", label: "Integrations", icon: Settings, permission: Permission.INTEGRATIONS_READ },
      { href: "/settings/data-import", label: "Data Import", icon: Database, permission: Permission.SETTINGS_WRITE },
      { href: "/settings/users", label: "Users & Roles", icon: Shield, permission: Permission.USERS_READ },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-60 border-r border-border bg-white h-screen flex flex-col shrink-0 overflow-hidden">
      <div className="p-5 border-b border-border">
        <FancomLogo size="sm" />
      </div>
      <nav className="flex-1 overflow-y-auto p-3 space-y-5">
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map(({ href, label, icon: Icon, permission }) => (
                <Can key={href} permission={permission}>
                  <Link
                    href={href}
                    className={cn(
                      "flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                      pathname === href || pathname.startsWith(href + "/")
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <Icon size={16} />
                    {label}
                  </Link>
                </Can>
              ))}
            </div>
          </div>
        ))}
      </nav>
    </aside>
  );
}
