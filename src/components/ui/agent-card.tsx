import { RobotStrokeIcon } from "@liteds/icons-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { WorkStatus } from "./status-mark";

const LABELS = {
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

export type AgentCardProps = Omit<ComponentProps<"article">, "children"> & {
  name: string;
  /** What this agent is for, in one line. */
  role?: ReactNode;
  /** An icon or an image. A robot when left out. */
  icon?: ReactNode;
  status?: WorkStatus;
  /** What it does right now, or what came out. */
  activity?: ReactNode;
  /** The tools it can use. */
  tools?: string[];
  /** Small facts in the footer, such as the model, the time and the cost. */
  facts?: { label: string; value: ReactNode }[];
  /** Buttons, such as Open or Stop. */
  actions?: ReactNode;
  labels?: Partial<typeof LABELS>;
};

const BADGE: Record<WorkStatus, string> = {
  pending: "bg-muted text-fg-muted",
  running: "bg-primary-subtle text-link",
  waiting: "bg-warning-subtle text-warning",
  done: "bg-success-subtle text-success",
  error: "bg-danger-subtle text-danger",
  skipped: "bg-muted text-fg-muted",
};

/**
 * One agent: who it is, what it is for and what it does now. While it works, its dot sends out a ring and the activity
 * line shimmers. The state is always written in words.
 */
export function AgentCard({
  name,
  role,
  icon,
  status = "pending",
  activity,
  tools = [],
  facts = [],
  actions,
  labels,
  className,
  ...props
}: AgentCardProps) {
  const l = { ...LABELS, ...labels };
  const working = status === "running";
  return (
    <article
      data-slot="agent-card"
      data-status={status}
      aria-label={name}
      className={cn("flex w-full flex-col gap-3 rounded-lg border border-line bg-bg p-4 text-left", className)}
      {...props}
    >
      <header className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted text-fg [&_img]:size-full [&_img]:object-cover [&_svg]:size-5"
        >
          {icon ?? <RobotStrokeIcon />}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-small font-medium text-fg">{name}</span>
          {role && <span className="text-caption text-fg-muted">{role}</span>}
        </span>
        <span
          role="status"
          className={cn(
            "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2 text-caption font-medium transition-colors",
            BADGE[status],
          )}
        >
          <span aria-hidden="true" className="relative flex size-1.5">
            {working && <span className="absolute inset-0 animate-ping rounded-full bg-current" />}
            <span className="relative size-1.5 rounded-full bg-current" />
          </span>
          {l.status[status]}
        </span>
      </header>
      {activity && (
        <p className={cn("text-small", status === "error" ? "text-danger" : "text-fg-muted")}>
          {working ? <span className="animate-shimmer bg-shimmer">{activity}</span> : activity}
        </p>
      )}
      {tools.length > 0 && (
        <ul role="list" aria-label={l.tools} className="flex flex-wrap gap-1.5">
          {tools.map((tool) => (
            <li key={tool} className="rounded-sm bg-muted px-1.5 py-0.5 text-caption text-fg-muted">
              {tool}
            </li>
          ))}
        </ul>
      )}
      {(facts.length > 0 || actions) && (
        <footer className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line pt-3">
          {facts.length > 0 && (
            <dl className="flex flex-wrap gap-x-5 gap-y-1.5">
              {facts.map((fact) => (
                <div key={fact.label} className="flex flex-col">
                  <dt className="text-caption text-fg-muted">{fact.label}</dt>
                  <dd className="text-caption font-medium text-fg tabular-nums">{fact.value}</dd>
                </div>
              ))}
            </dl>
          )}
          {actions && <div className="ml-auto flex items-center gap-2">{actions}</div>}
        </footer>
      )}
    </article>
  );
}
