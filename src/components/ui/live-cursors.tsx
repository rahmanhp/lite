"use client";

import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { personColors, type PersonColor } from "./data-utils";

export type LiveCursor = {
  id: string;
  name: string;
  /** From 0 to 100, so a cursor is at the same place on every screen. */
  x: number;
  y: number;
  color?: PersonColor;
  /** A short message next to the cursor, in place of the name. */
  message?: string;
};

export type LiveCursorsProps = Omit<ComponentProps<"div">, "onPointerMove"> & {
  /** The cursors of the others. */
  cursors: LiveCursor[];
  /** Where this person points, from 0 to 100, or `null` when they leave. Send it to the others, about ten times a second. */
  onMove?: (point: { x: number; y: number } | null) => void;
};

const COLORS = Object.keys(personColors) as PersonColor[];
const round = (n: number) => Math.round(Math.min(100, Math.max(0, n)) * 10) / 10;

/**
 * Shows where the others point on the same page. Put the page in it. The cursors glide between the places they get, so ten
 * updates a second look smooth. Screen readers skip them: use a Presence Bar to say who is here.
 */
export function LiveCursors({ cursors, onMove, className, children, ...props }: LiveCursorsProps) {
  return (
    <div
      data-slot="live-cursors"
      onPointerMove={(event) => {
        if (!onMove) return;
        const box = event.currentTarget.getBoundingClientRect();
        onMove({ x: round(((event.clientX - box.left) / box.width) * 100), y: round(((event.clientY - box.top) / box.height) * 100) });
      }}
      onPointerLeave={() => onMove?.(null)}
      className={cn("relative w-full", className)}
      {...props}
    >
      {children}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-[inherit]">
        {cursors.map((cursor, i) => {
          const color = personColors[cursor.color ?? COLORS[i % COLORS.length]];
          // On the right the label goes to the other side of the arrow, to stay in view.
          const flip = cursor.x > 75;
          return (
            // The layer is as big as the page, so moving it by a share of its own size needs no layout.
            <div
              key={cursor.id}
              className="absolute inset-0 animate-fade-in transition-transform duration-(--duration-normal) ease-linear"
              style={{ transform: `translate(${cursor.x}%, ${cursor.y}%)` }}
            >
              <svg viewBox="0 0 20 20" className="absolute top-0 left-0 size-5 drop-shadow-sm" style={{ fill: color }}>
                <path d="M2.2 1.2 17.4 8c.9.4.8 1.7-.1 2l-6 1.7-2.7 5.7c-.4.9-1.7.8-2-.2L1 2.5c-.2-.8.5-1.6 1.2-1.3Z" className="stroke-(--liteds-white)" strokeWidth="1.25" />
              </svg>
              <span
                className={cn("absolute top-4 max-w-48 px-2 py-0.5 text-caption font-medium text-(--liteds-white)", flip ? "right-full -mr-1 rounded-lg rounded-tr-none" : "left-4 rounded-lg rounded-tl-none", cursor.message ? "w-max" : "truncate whitespace-nowrap")}
                style={{ background: color }}
              >
                {cursor.message ?? cursor.name}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
