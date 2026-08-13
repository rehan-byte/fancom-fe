"use client";

import { useMemo } from "react";
import { Gantt, Willow } from "@svar-ui/react-gantt";
import "@svar-ui/react-gantt/all.css";
import { api } from "@/lib/api";

interface TaskRow {
  id: string;
  title: string;
  parent_id?: string | null;
  start_date: string | null;
  due_date: string | null;
  progress: number;
  is_milestone: boolean;
  wbs_code?: string | null;
}

interface LinkRow {
  id: string;
  predecessor_id: string;
  successor_id: string;
  dependency_type?: string;
}

interface Props {
  projectId: string;
  tasks: TaskRow[];
  links?: LinkRow[];
  onUpdated?: () => void;
  editable?: boolean;
}

export default function ProjectGantt({ projectId, tasks, links = [], onUpdated, editable = true }: Props) {
  const ganttTasks = useMemo(
    () =>
      tasks
        .filter((t) => t.start_date || t.due_date)
        .map((t) => {
          const start = t.start_date ? new Date(t.start_date) : new Date();
          const end = t.due_date
            ? new Date(t.due_date)
            : new Date(start.getTime() + 7 * 86400000);
          const duration = Math.max(1, Math.round((end.getTime() - start.getTime()) / 86400000));
          return {
            id: t.id,
            text: t.wbs_code ? `${t.wbs_code} ${t.title}` : t.title,
            start,
            end,
            duration,
            progress: t.progress,
            type: t.is_milestone ? "milestone" : t.parent_id ? "task" : "summary",
            parent: t.parent_id || 0,
            open: true,
          };
        }),
    [tasks]
  );

  const ganttLinks = useMemo(
    () =>
      links.map((l) => ({
        id: l.id,
        source: l.predecessor_id,
        target: l.successor_id,
        type: "e2s" as const,
      })),
    [links]
  );

  if (ganttTasks.length === 0) {
    return (
      <div className="text-muted-foreground text-sm py-8 text-center">
        No dated WBS tasks. Seed the ICT template or add tasks with start/due dates.
      </div>
    );
  }

  async function handleUpdate(ev: { id?: string | number; task?: { start?: Date; end?: Date; progress?: number } }) {
    if (!editable || !ev?.id || !ev.task) return;
    const id = String(ev.id);
    const patch: Record<string, unknown> = {};
    if (ev.task.start) patch.start_date = ev.task.start.toISOString().slice(0, 10);
    if (ev.task.end) patch.due_date = ev.task.end.toISOString().slice(0, 10);
    if (typeof ev.task.progress === "number") patch.progress = Math.round(ev.task.progress);
    if (Object.keys(patch).length === 0) return;
    try {
      await api(`/api/v1/tasks/${id}`, { method: "PATCH", body: JSON.stringify(patch) });
      onUpdated?.();
    } catch (e) {
      console.error(e);
    }
  }

  return (
    <div className="h-[480px] border border-border rounded-lg overflow-hidden bg-white" data-project={projectId}>
      <Willow>
        <Gantt
          tasks={ganttTasks}
          links={ganttLinks}
          onUpdateTask={(ev: { id?: string | number; task?: { start?: Date; end?: Date; progress?: number } }) => {
            void handleUpdate(ev);
          }}
        />
      </Willow>
    </div>
  );
}
