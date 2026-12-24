"use client";

import { CheckStrokeIcon, ListCheckStrokeIcon } from "@liteds/icons-react";
import { useEffect, useId, useRef, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";

const LABELS = {
  start: "Start",
  edit: "Edit plan",
  writing: "Writing the plan",
  ready: "The plan is ready",
  approved: "Plan approved",
};

export type PlanStep = {
  id: string;
  /** What happens, as a verb and an object. */
  title: string;
  /** One line more, such as the files it touches. */
  details?: ReactNode;
};

export type PlanProps = Omit<ComponentProps<"section">, "title" | "children"> & {
  /** The goal in a few words. */
  title: string;
  /** One or two sentences about the approach. */
  summary?: ReactNode;
  steps: PlanStep[];
  /** `writing` while the steps come in, `ready` for an answer, `approved` once it started. */
  status?: "writing" | "ready" | "approved";
  /** The line next to the buttons, such as "About 10 minutes". */
  note?: ReactNode;
  onStart?: () => void;
  /** Shows Edit plan when set. */
  onEdit?: () => void;
  labels?: Partial<typeof LABELS>;
};

/**
 * What the assistant wants to do, before it does it. Numbered steps on one line, which come in one by one while the
 * plan is written; Start and Edit plan at the end. After Start the card stays as a record, without the buttons.
 */
export function Plan({ title, summary, steps, status = "ready", note, onStart, onEdit, labels, className, ...props }: PlanProps) {
  const l = { ...LABELS, ...labels };
  const id = useId();
  const root = useRef<HTMLElement>(null);
  const started = useRef(false);
  const writing = status === "writing";
  // Start goes away after the press: keep the focus on the card instead of losing it.
  useEffect(() => {
    if (status === "approved" && started.current) root.current?.focus({ preventScroll: true });
    started.current = false;
  }, [status]);

  return (
    <section
      ref={root}
      data-slot="plan"
      data-status={status}
      tabIndex={-1}
      aria-labelledby={`${id}-title`}
      aria-busy={writing || undefined}
      className={cn("flex w-full flex-col rounded-lg border border-line bg-bg text-left", className)}
      {...props}
    >
      <header className="flex gap-3 p-4 pb-0">
        <span
          aria-hidden="true"
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-md transition-colors [&_svg]:size-4",
            status === "approved" ? "bg-success-subtle text-success" : "bg-primary-subtle text-link",
          )}
        >
          {status === "approved" ? <CheckStrokeIcon className="animate-spring-in" /> : <ListCheckStrokeIcon />}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p id={`${id}-title`} className="flex min-h-8 items-center text-small font-medium text-fg">
            {title}
          </p>
          {summary && <p className="text-small text-fg-muted">{summary}</p>}
        </div>
      </header>
      <ol role="list" className="flex flex-col p-4">
        {steps.map((step, i) => (
          <li key={step.id} className="group relative flex animate-message-in gap-3 pb-4 last:pb-0">
            {/* The line from this number to the next one. */}
            <span aria-hidden="true" className="absolute top-7 bottom-1 left-4 w-px -translate-x-1/2 bg-line group-last:hidden" />
            <span
              aria-hidden="true"
              className="mx-1 flex size-6 shrink-0 items-center justify-center rounded-full border border-line bg-bg text-caption font-medium text-fg-muted tabular-nums"
            >
              {i + 1}
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5 pt-0.5">
              <span className="text-small text-fg">{step.title}</span>
              {step.details && <span className="text-caption text-fg-muted">{step.details}</span>}
            </span>
          </li>
        ))}
        {writing && (
          <li aria-hidden="true" className="flex items-center gap-3">
            <span className="mx-1 size-6 shrink-0 animate-pulse rounded-full bg-muted" />
            <span className="h-3 w-2/5 animate-pulse rounded-full bg-muted" />
          </li>
        )}
      </ol>
      {status === "ready" && (onStart || onEdit) && (
        <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-line px-4 py-3">
          {note && <span className="mr-auto text-caption text-fg-muted">{note}</span>}
          {onEdit && (
            <Button size="sm" variant="ghost" onClick={onEdit}>
              {l.edit}
            </Button>
          )}
          {onStart && (
            <Button
              size="sm"
              onClick={() => {
                started.current = true;
                onStart();
              }}
            >
              {l.start}
            </Button>
          )}
        </footer>
      )}
      <span role="status" className="sr-only">
        {l[status]}
      </span>
    </section>
  );
}
