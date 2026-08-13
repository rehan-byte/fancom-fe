"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { PageHeader } from "@/components/layout/PageHeader";
import { TableCard } from "@/components/layout/DataTable";
import { StatusBadge } from "@/components/layout/StatusBadge";
import { api } from "@/lib/api";
import { Permission } from "@/lib/permissions";

interface Task {
  id: string;
  project_id: string;
  title: string;
  status: string;
  wbs_code: string | null;
  start_date: string | null;
  due_date: string | null;
  progress: number;
}

export default function MyTasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    api<Task[]>("/api/v1/my-tasks").then(setTasks).catch(console.error);
  }, []);

  return (
    <ProtectedRoute permissions={[Permission.TASKS_READ]}>
      <div>
        <PageHeader title="My Tasks" description="Work assigned to you across projects" />
        <TableCard>
          <table className="w-full text-sm min-w-[640px]">
            <thead>
              <tr className="text-muted-foreground border-b border-border bg-muted/40">
                <th className="text-left p-4 font-medium">WBS</th>
                <th className="text-left p-4 font-medium">Task</th>
                <th className="text-left p-4 font-medium">Due</th>
                <th className="text-right p-4 font-medium">Progress</th>
                <th className="text-right p-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {tasks.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-muted-foreground">
                    No tasks assigned. Ask your PM to assign WBS packages.
                  </td>
                </tr>
              ) : (
                tasks.map((t) => (
                  <tr key={t.id} className="border-b border-border/50">
                    <td className="p-4 text-muted-foreground">{t.wbs_code || "—"}</td>
                    <td className="p-4">
                      <Link href={`/projects/${t.project_id}`} className="hover:underline font-medium">
                        {t.title}
                      </Link>
                    </td>
                    <td className="p-4 whitespace-nowrap">{t.due_date || "—"}</td>
                    <td className="p-4 text-right tabular-nums">{t.progress}%</td>
                    <td className="p-4 text-right">
                      <StatusBadge status={t.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </TableCard>
      </div>
    </ProtectedRoute>
  );
}
