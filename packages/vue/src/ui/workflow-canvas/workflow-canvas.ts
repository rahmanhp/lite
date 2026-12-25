import type { Node } from "@vue-flow/core";
import type { VNodeChild } from "vue";
import { WORK_STATUS_LABELS, type WorkStatus } from "../status-mark";

export const LABELS = {
  canvas: "Workflow",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  fit: "Show everything",
  status: WORK_STATUS_LABELS,
  /** Read after a step, so the lines are clear without seeing them. */
  next: (names: string[]) => `leads to ${names.join(" and ")}`,
  /** How to use a step with a keyboard. */
  hint: "Press Enter to choose this step.",
  moveHint: "Press Enter to choose this step, then use the arrow keys to move it.",
};

export type WorkflowStep = {
  id: string;
  title: string;
  /** The kind of step, or what it does now. */
  details?: string;
  icon?: VNodeChild;
  status?: WorkStatus;
  /** Place on the canvas. Steps are laid out from the first to the last when no step has one. */
  position?: { x: number; y: number };
};

export type WorkflowLink = { from: string; to: string; /** A condition, such as "Approved". */ label?: string };

export type StepNode = Node<{ step: WorkflowStep; down: boolean; chosen: boolean }, Record<string, never>, "step">;

export const WIDTH = 208;

export const HEIGHT = 64;

/**
 * What Vue Flow needs to work (its own `base.css`, only the parts used here), in Lite colors. It sits in the base
 * layer, so utility classes win over it.
 */
export const STYLES = `@layer base {
.vue-flow { position: relative; z-index: 0; width: 100%; height: 100%; overflow: hidden; direction: ltr; }
.vue-flow__container { position: absolute; top: 0; left: 0; width: 100%; height: 100%; }
.vue-flow__pane { z-index: 1; touch-action: none; }
.vue-flow__pane.draggable { cursor: grab; }
.vue-flow__pane.dragging { cursor: grabbing; }
.vue-flow__transformationpane { z-index: 2; transform-origin: 0 0; pointer-events: none; }
.vue-flow__viewport { z-index: 4; overflow: clip; }
.vue-flow__background { z-index: -1; pointer-events: none; }
.vue-flow__background-pattern.dots { fill: var(--color-line-strong); }
.vue-flow__edges { position: absolute; }
.vue-flow__edges svg { position: absolute; overflow: visible; pointer-events: none; }
.vue-flow__edge { pointer-events: none; }
.vue-flow__edge-path { fill: none; stroke: var(--color-line-strong); stroke-width: 1.5; transition: stroke var(--duration-slow); }
.vue-flow__edge.is-done .vue-flow__edge-path { stroke: var(--color-success); }
.vue-flow__edge.is-running .vue-flow__edge-path { stroke: var(--color-link); stroke-dasharray: 6 5; animation: liteds-flow 600ms linear infinite; }
.vue-flow__edge-text { fill: var(--color-fg-muted); font-size: 0.75rem; }
.vue-flow__edge-textbg { fill: var(--color-surface); }
.vue-flow__arrowhead polyline { fill: none; stroke: var(--color-line-strong); }
.vue-flow__nodes { pointer-events: none; transform-origin: 0 0; }
.vue-flow__node { position: absolute; box-sizing: border-box; transform-origin: 0 0; user-select: none; pointer-events: all; border-radius: var(--radius-lg); }
.vue-flow__node.draggable { cursor: grab; }
.vue-flow__node.draggable.dragging { cursor: grabbing; }
.vue-flow__handle { position: absolute; pointer-events: none; }
.vue-flow__handle-left { top: 50%; left: 0; transform: translate(-50%, -50%); }
.vue-flow__handle-right { top: 50%; right: 0; transform: translate(50%, -50%); }
.vue-flow__handle-top { top: 0; left: 50%; transform: translate(-50%, -50%); }
.vue-flow__handle-bottom { bottom: 0; left: 50%; transform: translate(-50%, 50%); }
.vue-flow__panel { position: absolute; z-index: 5; margin: 0.75rem; }
.vue-flow__panel.bottom { bottom: 0; }
.vue-flow__panel.right { right: 0; }
.vue-flow__panel.left { left: 0; }
.vue-flow__attribution { margin: 0; padding: 0.125rem 0.375rem; font-size: 0.625rem; color: var(--color-fg-muted); }
@keyframes liteds-flow { from { stroke-dashoffset: 11; } }
}`;

/** Columns by the longest way from a first step; inside a column, each step sits near the steps it comes from. */
export function layout(steps: WorkflowStep[], links: WorkflowLink[], down: boolean) {
  const rank = new Map(steps.map((step) => [step.id, 0]));
  // At most one round per step, so a loop in the workflow cannot run forever.
  for (let round = 0; round < steps.length; round += 1) {
    let changed = false;
    for (const { from, to } of links) {
      const next = (rank.get(from) ?? 0) + 1;
      if (rank.has(from) && rank.has(to) && next < steps.length && next > (rank.get(to) ?? 0)) {
        rank.set(to, next);
        changed = true;
      }
    }
    if (!changed) break;
  }
  const columns: string[][] = [];
  for (const { id } of steps) (columns[rank.get(id) ?? 0] ??= []).push(id);
  const place = new Map<string, number>();
  const spots = new Map<string, { x: number; y: number }>();
  const across = down ? WIDTH + 32 : HEIGHT + 32;
  const along = down ? HEIGHT + 56 : WIDTH + 64;
  columns.filter(Boolean).forEach((column, i) => {
    const pull = (id: string) => {
      const before = links.filter((link) => link.to === id && place.has(link.from)).map((link) => place.get(link.from) ?? 0);
      return before.length ? before.reduce((sum, at) => sum + at, 0) / before.length : 0;
    };
    const sorted = column.map((id, k) => ({ id, k, pull: pull(id) })).sort((a, b) => a.pull - b.pull || a.k - b.k);
    sorted.forEach(({ id }, k) => {
      const at = (k - (sorted.length - 1) / 2) * across;
      place.set(id, at);
      spots.set(id, down ? { x: at, y: i * along } : { x: i * along, y: at });
    });
  });
  return spots;
}

export const FIT = { padding: "16px", maxZoom: 1 } as const;

export const calm = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
