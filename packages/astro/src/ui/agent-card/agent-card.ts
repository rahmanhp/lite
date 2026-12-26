import type { WorkStatus } from "../status-mark/status-mark";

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
export const BADGE: Record<WorkStatus, string> = {
  pending: "bg-muted text-fg-muted",
  running: "bg-primary-subtle text-link",
  waiting: "bg-warning-subtle text-warning",
  done: "bg-success-subtle text-success",
  error: "bg-danger-subtle text-danger",
  skipped: "bg-muted text-fg-muted",
};
