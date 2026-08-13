"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { PageHeader } from "@/components/layout/PageHeader";
import { TableCard } from "@/components/layout/DataTable";
import { api } from "@/lib/api";
import { Permission } from "@/lib/permissions";

interface PortfolioItem {
  id: string;
  name: string;
  fancom_project_number: string;
  delivery_phase: string;
  estimated_finish_date: string | null;
  schedule_flag: boolean;
  percent_complete: number;
}

export default function SchedulePage() {
  const [items, setItems] = useState<PortfolioItem[]>([]);

  useEffect(() => {
    api<PortfolioItem[]>("/api/v1/portfolio").then(setItems).catch(console.error);
  }, []);

  return (
    <ProtectedRoute permissions={[Permission.TASKS_READ]}>
      <div>
        <PageHeader
          title="Schedule"
          description="Portfolio schedule view — open a project for interactive Gantt"
        />
        <TableCard>
          <table className="w-full text-sm min-w-[720px]">
            <thead>
              <tr className="text-muted-foreground border-b border-border bg-muted/40">
                <th className="text-left p-4 font-medium">Project</th>
                <th className="text-left p-4 font-medium">Phase</th>
                <th className="text-right p-4 font-medium">% Complete</th>
                <th className="text-right p-4 font-medium">Finish</th>
                <th className="text-right p-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => (
                <tr key={p.id} className="border-b border-border/50">
                  <td className="p-4">
                    <Link href={`/projects/${p.id}?tab=gantt`} className="font-medium hover:underline">
                      {p.name}
                    </Link>
                    <p className="text-xs text-muted-foreground">{p.fancom_project_number}</p>
                  </td>
                  <td className="p-4 capitalize">{p.delivery_phase.replaceAll("_", " ")}</td>
                  <td className="p-4 text-right tabular-nums">{p.percent_complete}%</td>
                  <td className="p-4 text-right whitespace-nowrap">
                    {p.estimated_finish_date || "—"}
                  </td>
                  <td className="p-4 text-right">
                    {p.schedule_flag ? (
                      <span className="text-xs text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
                        Behind
                      </span>
                    ) : (
                      <span className="text-xs text-green-700 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full">
                        On track
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-muted-foreground">
                    No projects with schedule data.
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
