"use client";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/components/ui";
import { Icon } from "@/components/ui/Icon";

const HOLD = 300; // ms a finger rests on a card before it lifts, so swiping still scrolls

/**
 * A card you pick up and move. Mouse: drag it. Touch: press and hold, or drag the grip.
 * Keyboard: focus the grip and press the up or down arrow key.
 */
export function DragCard({ id, label, canDrag, target, onOver, onDropOn, onNudge, className, children }: {
  id: string; label: string; canDrag: boolean; target: boolean;
  onOver: (id: string | null) => void; onDropOn: (id: string) => void; onNudge: (by: -1 | 1) => void;
  className: string; children: React.ReactNode;
}) {
  const [offset, setOffset] = useState<{ x: number; y: number } | null>(null);
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);

  const down = (e: React.PointerEvent<HTMLLIElement>) => {
    if (!canDrag || e.button !== 0) return;
    const el = e.target as HTMLElement;
    const grip = !!el.closest("[data-grip]");
    if (!grip && el.closest("button, a, input, select, textarea, label")) return;
    const start = { x: e.clientX, y: e.clientY };
    const touch = e.pointerType !== "mouse";
    let lifted = false, over: string | null = null, timer = 0;
    const lift = () => { lifted = true; setOffset({ x: 0, y: 0 }); };
    if (grip) { e.preventDefault(); lift(); }
    else if (touch) timer = window.setTimeout(lift, HOLD);

    const move = (ev: PointerEvent) => {
      const x = ev.clientX - start.x, y = ev.clientY - start.y;
      if (!lifted) {
        if (Math.hypot(x, y) < 8) return;
        if (touch) { end(); return; } // they're scrolling
        lift();
      }
      setOffset({ x, y });
      over = null;
      for (const under of document.elementsFromPoint(ev.clientX, ev.clientY)) {
        const other = under.closest<HTMLElement>("[data-drop-id]")?.dataset.dropId;
        if (other && other !== id) { over = other; break; }
      }
      onOver(over);
      if (ev.clientY < 90) window.scrollBy(0, -12);
      else if (ev.clientY > window.innerHeight - 90) window.scrollBy(0, 12);
    };
    const noScroll = (ev: TouchEvent) => { if (lifted) ev.preventDefault(); };
    const end = () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", end);
      window.removeEventListener("touchmove", noScroll);
      setOffset(null);
      onOver(null);
      stop.current = null;
    };
    const up = () => { const to = lifted ? over : null; end(); if (to) onDropOn(to); };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", end);
    window.addEventListener("touchmove", noScroll, { passive: false });
    stop.current = end;
  };

  return (
    <li data-drop-id={canDrag ? id : undefined} onPointerDown={down} onContextMenu={(e) => { if (offset) e.preventDefault(); }}
      style={offset ? { transform: `translate(${offset.x}px, ${offset.y}px) scale(1.02)`, zIndex: 30, position: "relative" } : undefined}
      className={cx(className, canDrag && "cursor-grab select-none [-webkit-touch-callout:none]", offset && "cursor-grabbing opacity-90 shadow-[var(--shadow-2)]", target && "ring-4 ring-action ring-offset-2 ring-offset-bg")}>
      <div className="flex items-start gap-3">
        {children}
        {canDrag && (
          <button type="button" data-grip aria-label={`Move “${label}”. Drag, or press the up or down arrow key.`}
            onKeyDown={(e) => { if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); onNudge(e.key === "ArrowUp" ? -1 : 1); } }}
            className="grid size-11 shrink-0 cursor-grab touch-none place-items-center rounded-[10px] text-muted hover:bg-sunk">
            <Icon name="grip" size={22} />
          </button>
        )}
      </div>
    </li>
  );
}
