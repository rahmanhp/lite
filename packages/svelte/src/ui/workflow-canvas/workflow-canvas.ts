import type { Node } from "@xyflow/svelte";
import type { HTMLAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";
import { WORK_STATUS_LABELS, type WorkStatus } from "../status-mark";
import Step from "./Step.svelte";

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
  icon?: RenderNode;
  status?: WorkStatus;
  /** Place on the canvas. Steps are laid out from the first to the last when no step has one. */
  position?: { x: number; y: number };
};

export type WorkflowLink = { from: string; to: string; /** A condition, such as "Approved". */ label?: string };

export type WorkflowCanvasProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  steps: WorkflowStep[];
  links: WorkflowLink[];
  direction?: "right" | "down";
  /** Id of the chosen step. */
  value?: string;
  onValueChange?: (id: string) => void;
  /** Lets people drag the steps. Called with the new place. */
  onStepMove?: (id: string, position: { x: number; y: number }) => void;
  labels?: Partial<typeof LABELS>;
};

export type StepNode = Node<{ step: WorkflowStep; down: boolean }, "step">;

export const WIDTH = 208;

export const HEIGHT = 64;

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

export const NODE_TYPES = { step: Step };

export const FIT = { padding: "16px", maxZoom: 1 } as const;

export const calm = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
