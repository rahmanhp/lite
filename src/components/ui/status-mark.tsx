import { CancelStrokeIcon, CheckStrokeIcon, HandPalmStrokeIcon, MinusStrokeIcon } from "@liteds/icons-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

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

export type StatusMarkProps = Omit<ComponentProps<"span">, "children"> & {
  status: WorkStatus;
  /** Read out by screen readers. Leave it out when the state is written next to the mark. */
  label?: string;
};

const TONES: Record<WorkStatus, string> = {
  pending: "text-fg-muted",
  running: "text-link",
  waiting: "bg-warning-subtle text-warning",
  done: "bg-success-subtle text-success",
  error: "bg-danger-subtle text-danger",
  skipped: "bg-muted text-fg-muted",
};

const ICONS = { waiting: HandPalmStrokeIcon, done: CheckStrokeIcon, error: CancelStrokeIcon, skipped: MinusStrokeIcon };

/**
 * The 20px round mark of a task, a step, an agent or a node: a dashed ring that has not started, an arc that turns
 * while it runs, then a check, a cross, a dash or a hand. A new state springs in.
 */
export function StatusMark({ status, label, className, ...props }: StatusMarkProps) {
  const Icon = status === "pending" || status === "running" ? null : ICONS[status];
  return (
    <span
      data-slot="status-mark"
      data-status={status}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("inline-flex size-5 shrink-0 items-center justify-center rounded-full transition-colors", TONES[status], className)}
      {...props}
    >
      {Icon ? (
        <Icon key={status} aria-hidden="true" className="size-3 animate-spring-in" />
      ) : (
        <svg viewBox="0 0 20 20" fill="none" strokeWidth={status === "pending" ? 1.5 : 2} strokeLinecap="round" className={cn("size-full", status === "running" && "animate-spin")}>
          <circle
            cx="10"
            cy="10"
            r="8"
            strokeDasharray={status === "pending" ? "2.2 4.08" : undefined}
            className={status === "pending" ? "stroke-current" : "stroke-line"}
          />
          {status === "running" && <path d="M10 2a8 8 0 0 1 8 8" className="stroke-current" />}
        </svg>
      )}
    </span>
  );
}
