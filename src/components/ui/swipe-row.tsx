"use client";

import { useRef, useState, type ComponentProps, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export type SwipeRowAction = {
  label: string;
  icon: ReactNode;
  tone?: "neutral" | "primary" | "success" | "warning" | "danger";
  onSelect: () => void;
};

export type SwipeRowProps = Omit<ComponentProps<"div">, "onSelect"> & {
  /** Shown when the row goes to the right. */
  leading?: readonly SwipeRowAction[];
  /** Shown when the row goes to the left. The last one runs on a full swipe. */
  trailing?: readonly SwipeRowAction[];
  /** Whether a long swipe runs the outer action at once. */
  fullSwipe?: boolean;
};

const TONES = {
  neutral: "bg-muted text-fg",
  primary: "bg-primary text-primary-fg",
  success: "bg-success-subtle text-success",
  warning: "bg-warning-subtle text-warning",
  danger: "bg-danger-solid text-primary-fg",
};
/** The width of one action, in pixels. */
const ACTION = 76;
/** How much of the row a full swipe has to cross. */
const FULL = 0.6;

/**
 * A row of a list with actions behind it: swipe to the side to see them, swipe all the way to run the outer one. The
 * actions are real buttons, so Tab reaches them and opens the row by itself.
 */
export function SwipeRow({ leading = [], trailing = [], fullSwipe = true, className, children, ...props }: SwipeRowProps) {
  const root = useRef<HTMLDivElement>(null);
  const [x, setX] = useState(0);
  const [dragging, setDragging] = useState(false);
  /** Far enough that letting go runs the outer action. */
  const [full, setFull] = useState(false);
  const press = useRef<{ x: number; y: number; from: number; moved: boolean } | null>(null);
  const moved = useRef(false);

  const room = { left: leading.length * ACTION, right: trailing.length * ACTION };
  const width = () => root.current?.offsetWidth ?? 1;
  const isFull = (at: number) =>
    fullSwipe && (at > 0 ? room.left : room.right) > 0 && Math.abs(at) > Math.max(width() * FULL, (at > 0 ? room.left : room.right) + 24);

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const start = press.current;
    if (!start) return;
    const dx = event.clientX - start.x;
    if (!start.moved) {
      if (Math.abs(dx) < 8) return;
      // A finger that goes down the page scrolls it.
      if (Math.abs(event.clientY - start.y) > Math.abs(dx)) {
        press.current = null;
        return;
      }
      start.moved = true;
      moved.current = true;
      event.currentTarget.setPointerCapture?.(event.pointerId);
      setDragging(true);
    }
    let next = start.from + dx;
    if ((next > 0 && !leading.length) || (next < 0 && !trailing.length)) next *= 0.15;
    else if (!fullSwipe) next = Math.max(-room.right - 16, Math.min(room.left + 16, next));
    setX(next);
    setFull(isFull(next));
  };
  const onPointerUp = () => {
    const start = press.current;
    press.current = null;
    if (!start?.moved) return;
    setDragging(false);
    setFull(false);
    if (full) {
      const action = x > 0 ? leading[0] : trailing[trailing.length - 1];
      setX(0);
      action?.onSelect();
      return;
    }
    setX(x > room.left / 2 && room.left ? room.left : x < -room.right / 2 && room.right ? -room.right : 0);
  };

  const side = (actions: readonly SwipeRowAction[], place: "leading" | "trailing") => {
    if (!actions.length) return null;
    const left = place === "leading";
    const open = left ? Math.max(0, x) : Math.max(0, -x);
    const outer = left ? 0 : actions.length - 1;
    return (
      <div
        data-side={place}
        onFocus={(event) => event.target.matches(":focus-visible") && setX(left ? room.left : -room.right)}
        style={{ width: Math.max(open, left ? room.left : room.right) }}
        className={cn("absolute inset-y-0 flex", left ? "left-0" : "right-0", open === 0 && !dragging && "opacity-0 focus-within:opacity-100")}
      >
        {actions.map((action, i) => (
          <button
            key={action.label}
            type="button"
            onClick={() => {
              setX(0);
              action.onSelect();
            }}
            className={cn(
              "flex min-w-0 cursor-pointer flex-col items-center justify-center gap-1 overflow-hidden text-caption font-medium whitespace-nowrap transition-[flex-grow] duration-(--duration-normal) focus-visible:-outline-offset-4 [&_svg]:size-5",
              // On a full swipe the outer action takes all the room, to say what letting go does.
              full && i !== outer ? "grow-0 basis-0" : "grow basis-0",
              TONES[action.tone ?? "neutral"],
            )}
          >
            <span aria-hidden="true">{action.icon}</span>
            {action.label}
          </button>
        ))}
      </div>
    );
  };

  return (
    <div
      ref={root}
      data-slot="swipe-row"
      className={cn("relative w-full overflow-hidden bg-bg text-left", className)}
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setX(0)}
      onKeyDown={(event) => event.key === "Escape" && setX(0)}
      {...props}
    >
      {side(leading, "leading")}
      <div
        data-slot="swipe-row-content"
        style={{ transform: x ? `translateX(${x}px)` : undefined }}
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          moved.current = false;
          press.current = { x: event.clientX, y: event.clientY, from: x, moved: false };
        }}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        // A swipe is not a press on what is in the row, and a press on an open row only closes it.
        onClickCapture={(event) => {
          if (!moved.current && x === 0) return;
          event.preventDefault();
          event.stopPropagation();
          if (!moved.current) setX(0);
          moved.current = false;
        }}
        onDragStart={(event) => event.preventDefault()}
        className={cn(
          "relative z-10 touch-pan-y bg-bg select-none",
          !dragging && "transition-transform duration-(--duration-slow) ease-out",
        )}
      >
        {children}
      </div>
      {side(trailing, "trailing")}
    </div>
  );
}
