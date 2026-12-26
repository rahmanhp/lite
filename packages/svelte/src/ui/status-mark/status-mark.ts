import { CancelStrokeIcon, CheckStrokeIcon, HandPalmStrokeIcon, MinusStrokeIcon } from "@liteds/icons-svelte";
import type { HTMLAttributes } from "svelte/elements";

/** The state of one piece of work an agent does. */
export type WorkStatus = "pending" | "running" | "waiting" | "done" | "error" | "skipped";

/** The states in words, for the text next to a mark. */
export const WORK_STATUS_LABELS: Record<WorkStatus, string> = {
  pending: "Not started",
  running: "Working",
  waiting: "Needs you",
  done: "Done",
  error: "Failed",
  skipped: "Skipped",
};

export type StatusMarkProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
  status: WorkStatus;
  /** Read out by screen readers. Leave it out when the state is written next to the mark. */
  label?: string;
};

export const TONES: Record<WorkStatus, string> = {
  pending: "text-fg-muted",
  running: "text-link",
  waiting: "bg-warning-subtle text-warning",
  done: "bg-success-subtle text-success",
  error: "bg-danger-subtle text-danger",
  skipped: "bg-muted text-fg-muted",
};

export const ICONS = { waiting: HandPalmStrokeIcon, done: CheckStrokeIcon, error: CancelStrokeIcon, skipped: MinusStrokeIcon };
