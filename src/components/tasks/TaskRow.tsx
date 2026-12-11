"use client";
import Link from "next/link";
import { useApp } from "@/lib/store";
import { Checkbox, ProjectLabel, cx } from "@/components/ui";
import { Icon } from "@/components/ui/Icon";
import type { Task } from "@/types";

export function useCompleteTask() {
  const { dispatch, toast } = useApp();
  return (t: Task) => {
    dispatch({ type: "toggle", id: t.id });
    if (!t.done) toast(`Done: ${t.title}`, () => dispatch({ type: "toggle", id: t.id }));
  };
}

/** One line in a list. Tapping it opens the task's plan. */
export function TaskRow({ task }: { task: Task }) {
  const complete = useCompleteTask();
  return (
    <li className="flex items-center gap-1 rounded-[14px] pr-2 transition-colors hover:bg-sunk/60">
      <Checkbox checked={task.done} onChange={() => complete(task)} label={`Mark “${task.title}” ${task.done ? "not done" : "done"}`} />
      <Link href={`/task?id=${task.id}`} className="flex min-w-0 flex-1 items-center gap-2 py-3">
        <span className="min-w-0 flex-1">
          <span className={cx("block truncate text-[17px] font-semibold", task.done && "text-muted line-through")}>{task.title}</span>
          <ProjectLabel name={task.project} />
        </span>
        <Icon name="chevron" className="text-muted" />
      </Link>
    </li>
  );
}
