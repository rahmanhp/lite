import { Component, computed, input, signal } from "@angular/core";
import { brainStrokeIcon, handPalmStrokeIcon, robotStrokeIcon, wrenchStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { type Content, Render } from "@/lib/render";

export type RunKind = "model" | "tool" | "agent" | "wait";

const LABELS = {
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
  details?: Content;
};

const KINDS = {
  model: ["bg-primary", "text-link", brainStrokeIcon],
  tool: ["bg-info", "text-info", wrenchStrokeIcon],
  agent: ["bg-success", "text-success", robotStrokeIcon],
  wait: ["bg-warning", "text-warning", handPalmStrokeIcon],
} as const;

/** 850 as "850ms", 4200 as "4.2s", 72000 as "1m 12s". */
function formatDuration(ms: number) {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  const seconds = ms / 1000;
  if (seconds < 60) return `${Number(seconds.toFixed(1))}s`;
  const rest = Math.round(seconds % 60);
  return `${Math.floor(seconds / 60)}m${rest ? ` ${rest}s` : ""}`;
}

/** Up to four round steps for the axis: 1, 2 or 5 times a power of ten. */
function ticks(total: number) {
  const raw = total / 4;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((n) => n * power).find((n) => n >= raw) ?? raw;
  const list: number[] = [];
  for (let at = 0; at < total; at += step) list.push(at);
  return list;
}

// Name, track and time; on a small width the name and time sit above the track.
const grid = "grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 @min-[30rem]:grid-cols-[11rem_1fr_3.5rem]";

const track = "col-span-2 @min-[30rem]:col-span-1 @min-[30rem]:col-start-2 @min-[30rem]:row-start-1";

/**
 * Every step of a run on one time axis, so the slow ones stand out. The bar shows when a step ran and for how long, and
 * its color and icon say what kind it was. A step that still runs grows with `now`. Rows with details open in place.
 */
@Component({
  selector: "[liteRunTimeline]",
  imports: [Icon, Render],
  host: { "data-slot": "run-timeline", role: "group", "[attr.aria-label]": "ariaLabel() ?? l().run", "[class]": "classes()" },
  template: `
    <div class="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-b border-line px-4 py-3 text-caption text-fg-muted">
      @for (kind of kinds(); track kind) {
        <span class="inline-flex items-center gap-1.5">
          <span aria-hidden="true" [class]="cn('size-2 rounded-full', KINDS[kind][0])"></span>&ngsp;{{ l().kinds[kind] }}</span
        >
      }
      <span class="ml-auto"
        >{{ l().total }}&ngsp;<span class="font-medium text-fg tabular-nums">{{ formatDuration(total()) }}</span>
      </span>
    </div>
    <div class="px-2 pb-2">
      <div aria-hidden="true" [class]="cn(grid, 'px-2 pt-2 pb-1')">
        <span [class]="cn('relative h-4', track)">
          @for (ms of axis(); track ms) {
            <span class="absolute top-0 text-caption-sm text-fg-muted tabular-nums" [style]="{ left: at(ms) }">{{
              ms === 0 ? "0" : formatDuration(ms)
            }}</span>
          }
        </span>
      </div>
      <ul role="list" class="flex flex-col">
        @for (span of spans(); track span.id) {
          <li>
            @if (span.details) {
              <button
                type="button"
                [attr.aria-expanded]="open() === span.id"
                (click)="open.set(open() === span.id ? null : span.id)"
                [class]="
                  cn(
                    grid,
                    'w-full cursor-pointer rounded-md px-2 py-1.5 text-left transition-colors hover:bg-surface focus-visible:-outline-offset-2',
                    open() === span.id && 'bg-surface'
                  )
                "
              >
                <span class="flex min-w-0 items-center gap-2" [style]="{ paddingLeft: (span.depth ?? 0) * 0.875 + 'rem' }">
                  <svg
                    [liteIcon]="KINDS[span.kind ?? 'tool'][2]"
                    [class]="cn('size-4 shrink-0', span.error ? 'text-danger' : KINDS[span.kind ?? 'tool'][1])"
                  ></svg>
                  <span class="truncate text-small text-fg">{{ span.name }}</span>
                  <span class="sr-only">
                    , {{ l().kinds[span.kind ?? "tool"] }}{{ span.end === undefined ? ", " + l().running : ""
                    }}{{ span.error ? ", " + l().failed : "" }},
                  </span>
                </span>
                <span [class]="cn('text-right text-caption tabular-nums', span.error ? 'text-danger' : 'text-fg-muted')">{{
                  formatDuration((span.end ?? total()) - span.start)
                }}</span>
                <span aria-hidden="true" [class]="cn('relative h-5', track)">
                  @for (ms of axis(); track ms) {
                    <span class="absolute -inset-y-1.5 w-px bg-line" [style]="{ left: at(ms) }"></span>
                  }
                  <span
                    class="absolute inset-y-1 min-w-1 transition-[left,width] duration-(--duration-slow)"
                    [style]="{ left: at(span.start), width: at((span.end ?? total()) - span.start) }"
                  >
                    <span
                      [class]="
                        cn(
                          'block size-full origin-left animate-bar-in rounded-sm',
                          span.error ? 'bg-danger' : KINDS[span.kind ?? 'tool'][0],
                          span.end === undefined && 'bg-stripes'
                        )
                      "
                    ></span>
                  </span>
                </span>
              </button>
            } @else {
              <div [class]="cn(grid, 'px-2 py-1.5')">
                <span class="flex min-w-0 items-center gap-2" [style]="{ paddingLeft: (span.depth ?? 0) * 0.875 + 'rem' }">
                  <svg
                    [liteIcon]="KINDS[span.kind ?? 'tool'][2]"
                    [class]="cn('size-4 shrink-0', span.error ? 'text-danger' : KINDS[span.kind ?? 'tool'][1])"
                  ></svg>
                  <span class="truncate text-small text-fg">{{ span.name }}</span>
                  <span class="sr-only">
                    , {{ l().kinds[span.kind ?? "tool"] }}{{ span.end === undefined ? ", " + l().running : ""
                    }}{{ span.error ? ", " + l().failed : "" }},
                  </span>
                </span>
                <span [class]="cn('text-right text-caption tabular-nums', span.error ? 'text-danger' : 'text-fg-muted')">{{
                  formatDuration((span.end ?? total()) - span.start)
                }}</span>
                <span aria-hidden="true" [class]="cn('relative h-5', track)">
                  @for (ms of axis(); track ms) {
                    <span class="absolute -inset-y-1.5 w-px bg-line" [style]="{ left: at(ms) }"></span>
                  }
                  <span
                    class="absolute inset-y-1 min-w-1 transition-[left,width] duration-(--duration-slow)"
                    [style]="{ left: at(span.start), width: at((span.end ?? total()) - span.start) }"
                  >
                    <span
                      [class]="
                        cn(
                          'block size-full origin-left animate-bar-in rounded-sm',
                          span.error ? 'bg-danger' : KINDS[span.kind ?? 'tool'][0],
                          span.end === undefined && 'bg-stripes'
                        )
                      "
                    ></span>
                  </span>
                </span>
              </div>
            }
            @if (open() === span.id) {
              <div class="mx-2 mt-1 mb-2 animate-message-in rounded-md bg-surface px-3 py-2.5 text-caption text-fg-muted">
                <ng-container *liteRender="span.details; let text">{{ text }}</ng-container>
              </div>
            }
          </li>
        }
      </ul>
    </div>
  `,
})
export class RunTimeline {
  readonly spans = input.required<RunSpan[]>();
  /** How long the run has taken so far, in milliseconds. Needed while a step has no end. */
  readonly now = input<number>();
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly open = signal<string | null>(null);
  protected readonly total = computed(() => Math.max(1, this.now() ?? 0, ...this.spans().map((span) => span.end ?? span.start)));
  protected at(ms: number) {
    return `${(ms / this.total()) * 100}%`;
  }
  protected readonly kinds = computed(() =>
    (Object.keys(KINDS) as RunKind[]).filter((kind) => this.spans().some((span) => (span.kind ?? "tool") === kind)),
  );
  protected readonly axis = computed(() => ticks(this.total()));
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("@container w-full rounded-lg border border-line bg-bg text-left", this.userClass()));
  protected readonly cn = cn;
  protected readonly KINDS = KINDS;
  protected readonly formatDuration = formatDuration;
  protected readonly grid = grid;
  protected readonly track = track;
}
