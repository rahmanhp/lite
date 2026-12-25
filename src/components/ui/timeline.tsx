import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { toneSoft, type DataTone } from "./data-utils";

export type TimelineProps = ComponentProps<"ol"> & {
  /** `split` puts the time to the left of the line where there is room. */
  layout?: "stacked" | "split";
};

/** What happened, in order, along one line: the steps of an order, the history of a company, a schedule. */
export function Timeline({ layout = "stacked", className, ...props }: TimelineProps) {
  return (
    <div className="@container w-full">
      <ol data-slot="timeline" data-layout={layout} role="list" className={cn("group/timeline flex w-full flex-col text-left", className)} {...props} />
    </div>
  );
}

export type TimelineItemProps = Omit<ComponentProps<"li">, "title"> & {
  title: ReactNode;
  /** When it happened, as people read it: "9:41 AM", "12 Dec". */
  time?: string;
  /** The same moment for machines, such as "2026-12-12". */
  dateTime?: string;
  /** An icon in a 32px circle. Without one, the item gets a dot. */
  icon?: ReactNode;
  tone?: DataTone;
  /** `current` is where things are now, `upcoming` has not happened: its line is dashed. */
  state?: "done" | "current" | "upcoming";
};

export function TimelineItem({ title, time, dateTime, icon, tone = "neutral", state = "done", className, children, ...props }: TimelineItemProps) {
  const when = time && (
    <time dateTime={dateTime} className="text-caption text-fg-muted">
      {time}
    </time>
  );
  return (
    <li
      data-slot="timeline-item"
      data-state={state}
      aria-current={state === "current" ? "step" : undefined}
      className={cn("group/item flex gap-3", className)}
      {...props}
    >
      {time && (
        <span aria-hidden="true" className="hidden w-24 shrink-0 pt-1.5 text-right @min-[30rem]:group-data-[layout=split]/timeline:block">
          {when}
        </span>
      )}
      <span aria-hidden="true" className="flex w-8 shrink-0 flex-col items-center">
        <span className="flex size-8 shrink-0 items-center justify-center">
          {icon ? (
            <span
              className={cn(
                "flex size-8 items-center justify-center rounded-full [&_svg]:size-4",
                state === "upcoming" ? "border border-dashed border-line-strong text-fg-muted" : toneSoft[tone],
              )}
            >
              {icon}
            </span>
          ) : (
            <span
              className={cn(
                "size-2.5 rounded-full",
                state === "done" && "bg-fg-muted",
                state === "current" && "bg-primary ring-4 ring-primary-subtle",
                state === "upcoming" && "border-[1.5px] border-line-strong bg-bg",
              )}
            />
          )}
        </span>
        <span className={cn("my-1 min-h-2 flex-1 border-l group-last/item:hidden", state === "done" ? "border-line-strong" : "border-dashed border-line-strong")} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1 pt-1.5 pb-6 group-last/item:pb-0">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
          <span className={cn("min-w-0 text-small font-medium", state === "upcoming" ? "text-fg-muted" : "text-fg")}>{title}</span>
          {time && <span className="@min-[30rem]:group-data-[layout=split]/timeline:sr-only">{when}</span>}
        </div>
        {children && <div className="text-small text-fg-muted">{children}</div>}
      </div>
    </li>
  );
}
