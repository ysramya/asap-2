"use client";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/store";
import { Button, PrioritySelect } from "@/components/ui";
import { Icon } from "@/components/ui/Icon";
import { projectsOf } from "@/lib/planner";
import type { Task } from "@/types";

const field = "h-12 w-full rounded-[12px] border-2 border-line bg-bg px-3 text-base text-ink";

/** Change the task itself, right on its plan page. */
export function TaskDetails({ task }: { task: Task }) {
  const { state, dispatch, toast } = useApp();
  const router = useRouter();
  const update = (patch: Partial<Task>) => dispatch({ type: "update", id: task.id, patch });
  return (
    <section aria-label="Task details" className="flex flex-col gap-3 rounded-[18px] border border-line bg-surface p-4">
      <label className="flex flex-col gap-1 text-sm font-bold">Name
        <input defaultValue={task.title} key={task.title} onBlur={(e) => { const v = e.target.value.trim(); if (v && v !== task.title) update({ title: v }); }} className={field} />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm font-bold">📅 Due date
          <input type="date" value={task.due ?? ""} onChange={(e) => update({ due: e.target.value || undefined })} className={field} />
        </label>
        <label className="flex flex-col gap-1 text-sm font-bold">📁 Folder
          <select value={task.project} onChange={(e) => update({ project: e.target.value })} className={field}>
            {projectsOf(state.tasks).map((p) => <option key={p}>{p}</option>)}
          </select>
        </label>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-sm font-bold">🚩 Priority <PrioritySelect compact value={task.priority} onChange={(priority) => update({ priority })} /></span>
        <Button size="sm" variant="ghost" onClick={() => {
          const copy = task; dispatch({ type: "remove", id: task.id });
          toast("Task deleted", () => dispatch({ type: "addTasks", tasks: [copy] }));
          router.push("/work");
        }}><Icon name="trash" size={16} />Delete task</Button>
      </div>
    </section>
  );
}
