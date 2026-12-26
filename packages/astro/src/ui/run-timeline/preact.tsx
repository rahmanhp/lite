/** @jsxImportSource preact */
import { brainStrokeIcon, handPalmStrokeIcon, robotStrokeIcon, wrenchStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";
import type { ComponentProps } from "@/lib/props";
import { formatDuration, LABELS, type RunKind, type RunSpan, ticks } from "./run-timeline";

const BrainStrokeIcon = createIcon(brainStrokeIcon);
const WrenchStrokeIcon = createIcon(wrenchStrokeIcon);
const RobotStrokeIcon = createIcon(robotStrokeIcon);
const HandPalmStrokeIcon = createIcon(handPalmStrokeIcon);

export type RunTimelineProps = Omit<ComponentProps<"div">, "children"> & {
  spans: RunSpan[];
  /** How long the run has taken so far, in milliseconds. Needed while a step has no end. */
  now?: number;
  labels?: Partial<typeof LABELS>;
};
const KINDS = {
  model: ["bg-primary", "text-link", BrainStrokeIcon],
  tool: ["bg-info", "text-info", WrenchStrokeIcon],
  agent: ["bg-success", "text-success", RobotStrokeIcon],
  wait: ["bg-warning", "text-warning", HandPalmStrokeIcon],
} as const;
/**
 * Every step of a run on one time axis, so the slow ones stand out. The bar shows when a step ran and for how long, and
 * its color and icon say what kind it was. A step that still runs grows with `now`. Rows with details open in place.
 */
export function RunTimeline({ spans, now, labels, className, ...props }: RunTimelineProps) {
  const l = { ...LABELS, ...labels };
  const [open, setOpen] = useState<string | null>(null);
  const total = Math.max(1, now ?? 0, ...spans.map((span) => span.end ?? span.start));
  const at = (ms: number) => `${(ms / total) * 100}%`;
  const kinds = (Object.keys(KINDS) as RunKind[]).filter((kind) => spans.some((span) => (span.kind ?? "tool") === kind));
  const axis = ticks(total);
  // Name, track and time; on a small width the name and time sit above the track.
  const grid = "grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 @min-[30rem]:grid-cols-[11rem_1fr_3.5rem]";
  const track = "col-span-2 @min-[30rem]:col-span-1 @min-[30rem]:col-start-2 @min-[30rem]:row-start-1";

  return (
    <div
      data-slot="run-timeline"
      role="group"
      aria-label={l.run}
      className={cn("@container w-full rounded-lg border border-line bg-bg text-left", className)}
      {...props}
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-b border-line px-4 py-3 text-caption text-fg-muted">
        {kinds.map((kind) => (
          <span key={kind} className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className={cn("size-2 rounded-full", KINDS[kind][0])} />
            {l.kinds[kind]}
          </span>
        ))}
        <span className="ml-auto">
          {l.total} <span className="font-medium text-fg tabular-nums">{formatDuration(total)}</span>
        </span>
      </div>
      <div className="px-2 pb-2">
        <div aria-hidden="true" className={cn(grid, "px-2 pt-2 pb-1")}>
          <span className={cn("relative h-4", track)}>
            {axis.map((ms) => (
              <span key={ms} className="absolute top-0 text-caption-sm text-fg-muted tabular-nums" style={{ left: at(ms) }}>
                {ms === 0 ? "0" : formatDuration(ms)}
              </span>
            ))}
          </span>
        </div>
        <ul role="list" className="flex flex-col">
          {spans.map((span) => {
            const kind = span.kind ?? "tool";
            const [bar, tone, Icon] = KINDS[kind];
            const running = span.end === undefined;
            const time = formatDuration((span.end ?? total) - span.start);
            const shown = open === span.id;
            const row = (
              <>
                <span className="flex min-w-0 items-center gap-2" style={{ paddingLeft: `${(span.depth ?? 0) * 0.875}rem` }}>
                  <Icon aria-hidden="true" className={cn("size-4 shrink-0", span.error ? "text-danger" : tone)} />
                  <span className="truncate text-small text-fg">{span.name}</span>
                  <span className="sr-only">
                    , {l.kinds[kind]}
                    {running ? `, ${l.running}` : ""}
                    {span.error ? `, ${l.failed}` : ""},
                  </span>
                </span>
                <span className={cn("text-right text-caption tabular-nums", span.error ? "text-danger" : "text-fg-muted")}>{time}</span>
                <span aria-hidden="true" className={cn("relative h-5", track)}>
                  {axis.map((ms) => (
                    <span key={ms} className="absolute -inset-y-1.5 w-px bg-line" style={{ left: at(ms) }} />
                  ))}
                  <span
                    className="absolute inset-y-1 min-w-1 transition-[left,width] duration-(--duration-slow)"
                    style={{ left: at(span.start), width: at((span.end ?? total) - span.start) }}
                  >
                    <span
                      className={cn(
                        "block size-full origin-left animate-bar-in rounded-sm",
                        span.error ? "bg-danger" : bar,
                        running && "bg-stripes",
                      )}
                    />
                  </span>
                </span>
              </>
            );
            return (
              <li key={span.id}>
                {span.details ? (
                  <button
                    type="button"
                    aria-expanded={shown}
                    onClick={() => setOpen(shown ? null : span.id)}
                    className={cn(
                      grid,
                      "w-full cursor-pointer rounded-md px-2 py-1.5 text-left transition-colors hover:bg-surface focus-visible:-outline-offset-2",
                      shown && "bg-surface",
                    )}
                  >
                    {row}
                  </button>
                ) : (
                  <div className={cn(grid, "px-2 py-1.5")}>{row}</div>
                )}
                {shown && (
                  <div className="mx-2 mt-1 mb-2 animate-message-in rounded-md bg-surface px-3 py-2.5 text-caption text-fg-muted">
                    {span.details}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
