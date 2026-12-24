"use client";

import { ChevronDownStrokeIcon } from "@liteds/icons-react";
import { Collapsible as CollapsiblePrimitive } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { StatusMark, WORK_STATUS_LABELS, type WorkStatus } from "./status-mark";

const LABELS = {
  title: "Tasks",
  count: (done: number, total: number) => `${done} of ${total}`,
  progress: (done: number, total: number) => `${done} of ${total} tasks done`,
  status: WORK_STATUS_LABELS,
};

export type TaskItem = {
  id: string;
  title: string;
  status?: WorkStatus;
  /** One line under the title: what it is doing now, or why it stopped. */
  details?: ReactNode;
};

export type TaskListProps = Omit<ComponentProps<typeof CollapsiblePrimitive.Root>, "children" | "title"> & {
  title?: string;
  tasks: TaskItem[];
  labels?: Partial<typeof LABELS>;
};

/**
 * The work of an agent as a checklist that updates while it runs. The header holds the count and a thin bar, and
 * closes the list to one line with the task that runs now. A finished task gets a drawn check and a line through it.
 */
export function TaskList({ title, tasks, defaultOpen = true, labels, className, ...props }: TaskListProps) {
  const l = { ...LABELS, ...labels };
  const done = tasks.filter((task) => task.status === "done" || task.status === "skipped").length;
  const now = tasks.find((task) => task.status === "running") ?? tasks.find((task) => task.status === "waiting");
  const failed = tasks.some((task) => task.status === "error");
  return (
    <CollapsiblePrimitive.Root
      data-slot="task-list"
      defaultOpen={defaultOpen}
      className={cn("group/tasks w-full overflow-hidden rounded-lg border border-line bg-bg text-left", className)}
      {...props}
    >
      <CollapsiblePrimitive.Trigger className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-surface focus-visible:-outline-offset-2">
        <span className="shrink-0 text-small font-medium text-fg">{title ?? l.title}</span>
        <span className="min-w-0 flex-1 truncate text-caption text-fg-muted">
          <span className="animate-fade-in group-data-[state=open]/tasks:hidden">{now?.title}</span>
        </span>
        <span aria-hidden="true" className="shrink-0 text-caption text-fg-muted tabular-nums">
          {l.count(done, tasks.length)}
        </span>
        <span className="sr-only">{l.progress(done, tasks.length)}</span>
        <ChevronDownStrokeIcon
          aria-hidden="true"
          className="size-4 shrink-0 text-fg-muted transition-transform duration-(--duration-slow) group-data-[state=open]/tasks:rotate-180"
        />
      </CollapsiblePrimitive.Trigger>
      <span aria-hidden="true" className="block h-0.5 bg-line">
        <span
          className={cn(
            "block h-full transition-[width,background-color] duration-(--duration-slower)",
            failed ? "bg-danger" : done === tasks.length ? "bg-success" : "bg-primary",
          )}
          style={{ width: `${tasks.length ? (done / tasks.length) * 100 : 0}%` }}
        />
      </span>
      <CollapsiblePrimitive.Content className="overflow-hidden data-[state=closed]:animate-collapse-out data-[state=open]:animate-collapse-in">
        <ul role="list" className="flex flex-col p-2">
          {tasks.map(({ id, title: name, status = "pending", details }) => (
            <li
              key={id}
              data-status={status}
              className={cn("flex animate-message-in gap-3 rounded-md px-2 py-1.5 transition-colors", status === "running" && "bg-surface")}
            >
              <StatusMark status={status} label={l.status[status]} />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span
                  className={cn(
                    "w-fit bg-[linear-gradient(currentColor,currentColor)] bg-no-repeat text-small transition-[background-size,color] duration-(--duration-slower)",
                    // The line is a background, so it can be drawn from left to right, also over two lines of text.
                    "[background-position:0_55%]",
                    status === "done" ? "bg-size-[100%_1px] text-fg-muted" : "bg-size-[0%_1px]",
                    status === "running" ? "font-medium text-fg" : status !== "done" && "text-fg",
                    status === "skipped" && "text-fg-muted",
                  )}
                >
                  {name}
                </span>
                {details && (
                  <span className={cn("text-caption", status === "error" ? "text-danger" : "text-fg-muted")}>{details}</span>
                )}
              </span>
            </li>
          ))}
        </ul>
      </CollapsiblePrimitive.Content>
      {/* One short line per change, instead of the whole list. */}
      <span role="status" className="sr-only">
        {l.progress(done, tasks.length)}
      </span>
    </CollapsiblePrimitive.Root>
  );
}
