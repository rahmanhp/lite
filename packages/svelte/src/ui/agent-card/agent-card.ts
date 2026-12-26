import type { HTMLAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";
import type { WorkStatus } from "../status-mark";

export const LABELS = {
  status: {
    pending: "Idle",
    running: "Working",
    waiting: "Needs you",
    done: "Done",
    error: "Failed",
    skipped: "Stopped",
  } as Record<WorkStatus, string>,
  tools: "Tools",
};

export type AgentCardProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  name: string;
  /** What this agent is for, in one line. */
  role?: RenderNode;
  /** An icon or an image. A robot when left out. */
  icon?: RenderNode;
  status?: WorkStatus;
  /** What it does right now, or what came out. */
  activity?: RenderNode;
  /** The tools it can use. */
  tools?: string[];
  /** Small facts in the footer, such as the model, the time and the cost. */
  facts?: { label: string; value: RenderNode }[];
  /** Buttons, such as Open or Stop. */
  actions?: RenderNode;
  labels?: Partial<typeof LABELS>;
};

export const BADGE: Record<WorkStatus, string> = {
  pending: "bg-muted text-fg-muted",
  running: "bg-primary-subtle text-link",
  waiting: "bg-warning-subtle text-warning",
  done: "bg-success-subtle text-success",
  error: "bg-danger-subtle text-danger",
  skipped: "bg-muted text-fg-muted",
};
