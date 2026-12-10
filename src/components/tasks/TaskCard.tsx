"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { useApp } from "@/lib/store";
import { Checkbox, PriorityMark, ProjectLabel, cx } from "@/components/ui";
import { Icon } from "@/components/ui/Icon";
import { dueLabel, taskStatus } from "@/lib/planner";
import { useCompleteTask } from "./TaskRow";
import type { Priority, Task } from "@/types";

const STRIPE = { high: "border-l-[#c05c35]", medium: "border-l-[#eda24e]", low: "border-l-[#a1b076]" } as const;

export type DragApi = {
  dragId: string | null; overId: string | null;
  start: (id: string) => void; over: (id: string) => void; drop: (id: string) => void; end: () => void;
  col: (p: Priority) => void; dropCol: (p: Priority) => void;
};

/** One task as a card. Drag it anywhere, or use the arrows; suggestions never move it for you. */
export function TaskCard({ task, rank, suggested, drag, canDrag, onEdit, onShift, first, last }: {
  task: Task; rank?: number; suggested?: boolean; drag: DragApi; canDrag: boolean; onEdit: () => void;
  onShift: (dir: -1 | 1) => void; first: boolean; last: boolean;
}) {
  const { state } = useApp();
  const complete = useCompleteTask();
  const status = taskStatus(task, state.activeTaskId);
  const done = task.steps.filter((s) => s.done).length;
  const pct = task.steps.length ? Math.round((done / task.steps.length) * 100) : 0;
  const due = dueLabel(task.due);
  const dragging = drag.dragId === task.id;
  const target = canDrag && drag.overId === task.id && drag.dragId !== task.id;

  // Touch and pen: drag from the grip. (Mouse uses native drag and drop on the card.)
  const [pos, setPos] = useState<{ dx: number; dy: number } | null>(null);
  const from = useRef({ x: 0, y: 0 });
  const touching = useRef(false);
  const hit = (x: number, y: number) => {
    for (const el of document.elementsFromPoint(x, y)) {
      const c = (el as HTMLElement).closest?.("[data-task-id]") as HTMLElement | null;
      if (c && c.dataset.taskId !== task.id) return { card: c.dataset.taskId! };
      const k = (el as HTMLElement).closest?.("[data-col]") as HTMLElement | null;
      if (k) return { col: k.dataset.col as Priority };
    }
    return {} as { card?: string; col?: Priority };
  };
  const stop = () => { touching.current = false; setPos(null); };
  const down = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") return;
    e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId);
    touching.current = true; from.current = { x: e.clientX, y: e.clientY }; setPos({ dx: 0, dy: 0 }); drag.start(task.id);
  };
  const move = (e: React.PointerEvent) => {
    if (!touching.current) return;
    setPos({ dx: e.clientX - from.current.x, dy: e.clientY - from.current.y });
    const h = hit(e.clientX, e.clientY);
    if (h.card) drag.over(h.card); else if (h.col) drag.col(h.col);
    const edge = 80; // scroll the page when the finger nears the top or bottom
    if (e.clientY < edge) window.scrollBy(0, -12); else if (e.clientY > window.innerHeight - edge) window.scrollBy(0, 12);
  };
  const up = (e: React.PointerEvent) => {
    if (!touching.current) return;
    const h = hit(e.clientX, e.clientY);
    stop();
    if (h.card) drag.drop(h.card); else if (h.col) drag.dropCol(h.col); else drag.end();
  };
  const cancel = () => { if (!touching.current) return; stop(); drag.end(); };

  return (
    <li
      data-task-id={task.id}
      draggable={canDrag}
      style={pos ? { transform: `translate(${pos.dx}px, ${pos.dy}px) scale(1.02)`, transition: "none", zIndex: 30, touchAction: "none" } : undefined}
      onDragStart={(e) => { if (touching.current) { e.preventDefault(); return; } e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", task.id); drag.start(task.id); }}
      onDragOver={(e) => { if (!canDrag || !drag.dragId) return; e.preventDefault(); e.stopPropagation(); drag.over(task.id); }}
      onDrop={(e) => { if (!canDrag) return; e.preventDefault(); e.stopPropagation(); drag.drop(task.id); }}
      onDragEnd={drag.end}
      className={cx("group relative flex flex-col gap-3 rounded-[16px] border border-l-4 border-line bg-surface p-4 shadow-[var(--shadow-1)] transition-[opacity,box-shadow,transform] duration-[160ms]",
        STRIPE[task.priority], canDrag && "cursor-grab active:cursor-grabbing", dragging && !pos && "scale-[.98] opacity-40", pos && "shadow-[var(--shadow-2)] opacity-90", target && "ring-2 ring-action ring-offset-2 ring-offset-bg")}>
      <div className="flex items-start gap-1">
        <Checkbox checked={task.done} onChange={() => complete(task)} label={`Mark “${task.title}” done`} />
        <div className="min-w-0 flex-1 pt-2">
          <button onClick={onEdit} className="text-left text-[17px] font-semibold leading-snug hover:underline">{task.title}</button>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1"><ProjectLabel name={task.project} /><span className="tnum text-sm text-muted">{task.minutes} min</span></div>
        </div>
        {canDrag && <span className="grid size-11 shrink-0 touch-none place-items-center rounded-[10px] text-muted active:bg-sunk" aria-hidden title="Drag to reorder"
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel}><Icon name="grip" size={18} /></span>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <PriorityMark level={task.priority} />
        {due && <span className={cx("rounded-md px-1.5 py-0.5 text-xs font-semibold", due === "Overdue" ? "bg-warm-soft text-ink" : "bg-sunk text-muted")}>{due}</span>}
        <span className="rounded-md bg-sunk px-1.5 py-0.5 text-xs font-semibold text-muted">{status}</span>
        {task.today && <span className="rounded-md bg-action-soft px-1.5 py-0.5 text-xs font-semibold">In today</span>}
        {suggested && rank !== undefined && <span className="inline-flex items-center gap-1 rounded-md bg-ai-soft px-1.5 py-0.5 text-xs font-bold text-ai-ink"><Icon name="spark" size={11} />AI suggests #{rank + 1}</span>}
      </div>
      {task.steps.length > 0 && (
        <div aria-label={`${done} of ${task.steps.length} steps done`}>
          <div className="h-1.5 overflow-hidden rounded-full bg-sunk"><div className="h-full rounded-full bg-action transition-[width] duration-300" style={{ width: `${pct}%` }} /></div>
          <p className="tnum mt-1 text-xs text-muted">{done}/{task.steps.length} steps</p>
        </div>
      )}
      <div className="mt-auto flex items-center gap-1 border-t border-line pt-2">
        <Link href={`/task?id=${task.id}`} className="inline-flex h-11 items-center sm:h-9 gap-1.5 rounded-[8px] px-2.5 text-sm font-semibold text-ai-ink hover:bg-ai-soft"><Icon name="spark" size={14} />Plan</Link>
        <button onClick={onEdit} className="inline-flex h-11 items-center sm:h-9 rounded-[8px] px-2.5 text-sm font-semibold text-muted hover:bg-sunk hover:text-ink">Edit</button>
        {canDrag && (
          <span className="ml-auto flex">
            <button aria-label={`Move “${task.title}” earlier`} disabled={first} onClick={() => onShift(-1)} className="grid size-11 place-items-center rounded-[8px] sm:size-9 text-muted hover:bg-sunk disabled:opacity-30"><Icon name="chevron" size={16} className="rotate-180" /></button>
            <button aria-label={`Move “${task.title}” later`} disabled={last} onClick={() => onShift(1)} className="grid size-11 place-items-center rounded-[8px] sm:size-9 text-muted hover:bg-sunk disabled:opacity-30"><Icon name="chevron" size={16} /></button>
          </span>
        )}
      </div>
    </li>
  );
}
