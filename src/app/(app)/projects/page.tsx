"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { PageHeader } from "@/components/layout/PageHeader";
import { TableCard } from "@/components/layout/DataTable";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/layout/StatusBadge";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus } from "lucide-react";

interface Project {
  id: string;
  fancom_project_number: string;
  name: string;
  contract_value: number;
  percent_invoiced: number;
  balance_remaining: number;
  stage: string;
  client_name?: string;
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<Project[]>("/api/v1/projects")
      .then(setProjects)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <PageHeader title="Projects" description="Active and completed consulting engagements">
        <Link href="/projects/new">
          <Button>
            <Plus size={16} />
            New Project Intake
          </Button>
        </Link>
      </PageHeader>

      {loading ? (
        <Skeleton className="h-64 w-full rounded-lg" />
      ) : (
        <TableCard>
          <table className="w-full text-sm min-w-[720px]">
            <thead>
              <tr className="text-muted-foreground border-b border-border bg-muted/40">
                <th className="text-left p-4 font-medium">Project #</th>
                <th className="text-left p-4 font-medium">Name</th>
                <th className="text-right p-4 font-medium">Contract</th>
                <th className="text-right p-4 font-medium">Invoiced</th>
                <th className="text-right p-4 font-medium">Remaining</th>
                <th className="text-right p-4 font-medium">Stage</th>
              </tr>
            </thead>
            <tbody>
              {projects.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-muted-foreground">
                    No projects yet. Import Excel data or create a new project intake.
                  </td>
                </tr>
              ) : (
                projects.map((p) => (
                  <tr key={p.id} className="border-b border-border/60 hover:bg-muted/30 transition-colors">
                    <td className="p-4">
                      <Link href={`/projects/${p.id}`} className="text-primary hover:underline font-medium">
                        {p.fancom_project_number}
                      </Link>
                    </td>
                    <td className="p-4">{p.name}</td>
                    <td className="p-4 text-right">{formatCurrency(p.contract_value)}</td>
                    <td className="p-4 text-right">{formatPercent(p.percent_invoiced)}</td>
                    <td className="p-4 text-right">{formatCurrency(p.balance_remaining)}</td>
                    <td className="p-4 text-right">
                      <StatusBadge status={p.stage} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </TableCard>
      )}
    </div>
  );
}
