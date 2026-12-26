import { BrainStrokeIcon, HandPalmStrokeIcon, RobotStrokeIcon, WrenchStrokeIcon } from "@liteds/icons-svelte";
import type { HTMLAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";

export type RunKind = "model" | "tool" | "agent" | "wait";

export const LABELS = {
  run: "Run timeline",
  kinds: { model: "Model", tool: "Tool", agent: "Agent", wait: "Waiting for you" } as Record<RunKind, string>,
  running: "running",
  failed: "failed",
  total: "Total",
};

export type RunSpan = {
  id: string;
  name: string;
  kind?: RunKind;
  /** Milliseconds from the start of the run. */
  start: number;
  /** Leave it out while it runs. */
  end?: number;
  /** 1 for a step inside the step above it, 2 for one inside that. */
  depth?: number;
  error?: boolean;
  /** Shown under the row when it is open: tokens, input, output. */
  details?: RenderNode;
};

export type RunTimelineProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  spans: RunSpan[];
  /** How long the run has taken so far, in milliseconds. Needed while a step has no end. */
  now?: number;
  labels?: Partial<typeof LABELS>;
};

export const KINDS = {
  model: ["bg-primary", "text-link", BrainStrokeIcon],
  tool: ["bg-info", "text-info", WrenchStrokeIcon],
  agent: ["bg-success", "text-success", RobotStrokeIcon],
  wait: ["bg-warning", "text-warning", HandPalmStrokeIcon],
} as const;

/** 850 as "850ms", 4200 as "4.2s", 72000 as "1m 12s". */
export function formatDuration(ms: number) {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  const seconds = ms / 1000;
  if (seconds < 60) return `${Number(seconds.toFixed(1))}s`;
  const rest = Math.round(seconds % 60);
  return `${Math.floor(seconds / 60)}m${rest ? ` ${rest}s` : ""}`;
}

/** Up to four round steps for the axis: 1, 2 or 5 times a power of ten. */
export function ticks(total: number) {
  const raw = total / 4;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((n) => n * power).find((n) => n >= raw) ?? raw;
  const list: number[] = [];
  for (let at = 0; at < total; at += step) list.push(at);
  return list;
}
