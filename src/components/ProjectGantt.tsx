"use client";

interface GanttTask {
  id: string;
  text: string;
  start: Date;
  end: Date;
  progress: number;
  type?: string;
}

interface Props {
  projectId: string;
  tasks: Array<{
    id: string;
    title: string;
    start_date: string | null;
    due_date: string | null;
    progress: number;
    is_milestone: boolean;
  }>;
  milestones: Array<{
    id: string;
    name: string;
    due_date: string | null;
    amount: number;
    is_invoiced: boolean;
  }>;
}

export default function ProjectGantt({ tasks, milestones }: Props) {
  const ganttTasks: GanttTask[] = [];

  tasks.forEach((t) => {
    const start = t.start_date ? new Date(t.start_date) : new Date();
    const end = t.due_date ? new Date(t.due_date) : new Date(start.getTime() + 7 * 86400000);
    ganttTasks.push({
      id: t.id,
      text: t.title,
      start,
      end,
      progress: t.progress / 100,
      type: t.is_milestone ? "milestone" : "task",
    });
  });

  milestones.forEach((m) => {
    if (!m.due_date) return;
    const d = new Date(m.due_date);
    ganttTasks.push({
      id: `ms-${m.id}`,
      text: `${m.name} ($${m.amount})`,
      start: d,
      end: d,
      progress: m.is_invoiced ? 1 : 0,
      type: "milestone",
    });
  });

  if (ganttTasks.length === 0) {
    return (
      <div className="text-slate-400 text-sm py-8 text-center">
        No tasks or milestones with dates. Add tasks via the PM API or milestones in project intake.
      </div>
    );
  }

  const minDate = new Date(Math.min(...ganttTasks.map((t) => t.start.getTime())));
  const maxDate = new Date(Math.max(...ganttTasks.map((t) => t.end.getTime())));
  const totalDays = Math.max(1, (maxDate.getTime() - minDate.getTime()) / 86400000);

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[600px]">
        <div className="flex border-b border-border pb-2 mb-2 text-xs text-slate-400">
          <div className="w-48">Task</div>
          <div className="flex-1 relative h-6">
            <span>{minDate.toLocaleDateString()}</span>
            <span className="absolute right-0">{maxDate.toLocaleDateString()}</span>
          </div>
        </div>
        {ganttTasks.map((task) => {
          const left = ((task.start.getTime() - minDate.getTime()) / 86400000 / totalDays) * 100;
          const width = Math.max(
            2,
            ((task.end.getTime() - task.start.getTime()) / 86400000 / totalDays) * 100
          );
          const color =
            task.type === "milestone"
              ? "bg-purple-500"
              : task.progress >= 1
              ? "bg-green-500"
              : "bg-blue-500";
          return (
            <div key={task.id} className="flex items-center mb-2 text-sm">
              <div className="w-48 truncate pr-2 text-slate-300">{task.text}</div>
              <div className="flex-1 relative h-6 bg-slate-800 rounded">
                <div
                  className={`absolute top-1 h-4 rounded ${color} opacity-80`}
                  style={{ left: `${left}%`, width: `${width}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <p className="text-xs text-slate-500 mt-4">
        Lightweight Gantt view. Install @svar-ui/react-gantt for full drag-and-drop scheduling.
      </p>
    </div>
  );
}
