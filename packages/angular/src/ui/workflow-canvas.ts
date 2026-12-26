import {
  afterRenderEffect,
  booleanAttribute,
  Component,
  computed,
  DOCUMENT,
  ElementRef,
  inject,
  input,
  linkedSignal,
  model,
  signal,
  untracked,
  viewChild,
} from "@angular/core";
import { frameCornersStrokeIcon, minusStrokeIcon, plusStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { elementOf, uid } from "@/lib/reactive";
import { type Content, Render } from "@/lib/render";
import { isCalm } from "./effect-utils";
import { IconButton } from "./icon-button";
import { StatusMark, WORK_STATUS_LABELS, type WorkStatus } from "./status-mark";

const LABELS = {
  canvas: "Workflow",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  fit: "Show everything",
  status: WORK_STATUS_LABELS,
  /** Read after a step, so the lines are clear without seeing them. */
  next: (names: string[]) => `leads to ${names.join(" and ")}`,
  /** How to use a step with a keyboard. */
  hint: "Press Enter to choose this step.",
  moveHint: "Press Enter to choose this step, then use the arrow keys to move it.",
};

export type WorkflowStep = {
  id: string;
  title: string;
  /** The kind of step, or what it does now. */
  details?: string;
  icon?: Content;
  status?: WorkStatus;
  /** Place on the canvas. Steps are laid out from the first to the last when no step has one. */
  position?: { x: number; y: number };
};

export type WorkflowLink = { from: string; to: string; /** A condition, such as "Approved". */ label?: string };

type Point = { x: number; y: number };

const WIDTH = 208;
const HEIGHT = 64;
/** How far people can zoom, and how close the first view gets at most. */
const ZOOM = { min: 0.3, max: 1.5, fit: 1 };
/** Room around the steps when everything shows. */
const EDGE = 16;
/** Dashes that move along the line into a running step. */
const STYLES = "@keyframes liteds-flow { from { stroke-dashoffset: 11; } }";

/** Columns by the longest way from a first step; inside a column, each step sits near the steps it comes from. */
function layout(steps: WorkflowStep[], links: WorkflowLink[], down: boolean) {
  const rank = new Map(steps.map((step) => [step.id, 0]));
  // At most one round per step, so a loop in the workflow cannot run forever.
  for (let round = 0; round < steps.length; round += 1) {
    let changed = false;
    for (const { from, to } of links) {
      const next = (rank.get(from) ?? 0) + 1;
      if (rank.has(from) && rank.has(to) && next < steps.length && next > (rank.get(to) ?? 0)) {
        rank.set(to, next);
        changed = true;
      }
    }
    if (!changed) break;
  }
  const columns: string[][] = [];
  for (const { id } of steps) (columns[rank.get(id) ?? 0] ??= []).push(id);
  const place = new Map<string, number>();
  const spots = new Map<string, { x: number; y: number }>();
  const across = down ? WIDTH + 32 : HEIGHT + 32;
  const along = down ? HEIGHT + 56 : WIDTH + 64;
  columns.filter(Boolean).forEach((column, i) => {
    const pull = (id: string) => {
      const before = links.filter((link) => link.to === id && place.has(link.from)).map((link) => place.get(link.from) ?? 0);
      return before.length ? before.reduce((sum, at) => sum + at, 0) / before.length : 0;
    };
    const sorted = column.map((id, k) => ({ id, k, pull: pull(id) })).sort((a, b) => a.pull - b.pull || a.k - b.k);
    sorted.forEach(({ id }, k) => {
      const at = (k - (sorted.length - 1) / 2) * across;
      place.set(id, at);
      spots.set(id, down ? { x: at, y: i * along } : { x: i * along, y: at });
    });
  });
  return spots;
}

/** A line with square corners, rounded a little, and the place for its label. */
function route(from: Point, to: Point, down: boolean) {
  // Worked out for a line that goes to the right, and turned for one that goes down.
  const turn = ({ x, y }: Point): Point => (down ? { x: y, y: x } : { x, y });
  const [a, b] = [turn(from), turn(to)];
  const out = 20;
  const middle = (a.x + b.x) / 2;
  // A line that goes back leaves and arrives in the right direction too.
  const between = (a.y + b.y) / 2;
  const points =
    b.x - a.x >= out * 2
      ? [a, { x: middle, y: a.y }, { x: middle, y: b.y }, b]
      : [a, { x: a.x + out, y: a.y }, { x: a.x + out, y: between }, { x: b.x - out, y: between }, { x: b.x - out, y: b.y }, b];
  const text = ({ x, y }: Point) => (down ? `${y},${x}` : `${x},${y}`);
  let path = `M${text(points[0])}`;
  for (let i = 1; i < points.length - 1; i += 1) {
    const [before, corner, after] = [points[i - 1], points[i], points[i + 1]];
    const near = (end: Point) => {
      const length = Math.hypot(end.x - corner.x, end.y - corner.y);
      const share = length === 0 ? 0 : Math.min(5, length / 2) / length;
      return { x: corner.x + (end.x - corner.x) * share, y: corner.y + (end.y - corner.y) * share };
    };
    path += ` L${text(near(before))} Q${text(corner)} ${text(near(after))}`;
  }
  return { path: `${path} L${text(b)}`, label: turn({ x: middle, y: between }) };
}

const handle = "pointer-events-none absolute size-2 rounded-full border border-line-strong bg-bg";

@Component({
  selector: "[liteWorkflowCanvasStep]",
  imports: [Render, StatusMark],
  host: { "[attr.data-status]": "status()", "[class]": "classes()" },
  template: `
    <span [class]="cn(handle, down() ? '-top-1 left-1/2 -translate-x-1/2' : 'top-1/2 -left-1 -translate-y-1/2')"></span>
    @if (step().icon) {
      <span class="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-fg-muted [&_svg]:size-4">
        <ng-container *liteRender="step().icon; let text">{{ text }}</ng-container>
      </span>
    }
    <span class="flex min-w-0 flex-1 flex-col">
      <span class="truncate text-small font-medium text-fg">{{ step().title }}</span>
      @if (step().details) {
        <span [class]="cn('truncate text-caption', status() === 'error' ? 'text-danger' : 'text-fg-muted')">{{ step().details }}</span>
      }
    </span>
    <span liteStatusMark [status]="status()" [class]="cn(status() === 'pending' && 'text-line-strong')"></span>
    <span [class]="cn(handle, down() ? '-bottom-1 left-1/2 -translate-x-1/2' : 'top-1/2 -right-1 -translate-y-1/2')"></span>
  `,
})
class Step {
  readonly step = input.required<WorkflowStep>();
  readonly down = input(false, { transform: booleanAttribute });
  readonly chosen = input(false, { transform: booleanAttribute });
  protected readonly status = computed(() => this.step().status ?? "pending");
  protected readonly classes = computed(() =>
    cn(
      "relative flex size-full items-center gap-2.5 rounded-lg border bg-bg px-3 text-left shadow-sm transition-[border-color,box-shadow]",
      this.chosen()
        ? "border-ring ring-1 ring-ring"
        : {
            pending: "border-line",
            running: "border-link",
            waiting: "border-warning",
            done: "border-line",
            error: "border-danger",
            skipped: "border-line",
          }[this.status()],
    ),
  );
  protected readonly cn = cn;
  protected readonly handle = handle;
}

/**
 * The steps of an automation and how they connect. Steps are laid out by themselves, or stay where you put them; the
 * line into a running step moves, and finished lines turn green. Drag to look around, pinch to zoom. It fills the
 * height of its parent.
 */
@Component({
  selector: "[liteWorkflowCanvas]",
  imports: [Icon, IconButton, Step],
  host: { "data-slot": "workflow-canvas", role: "group", "[attr.aria-label]": "ariaLabel() ?? l().canvas", "[class]": "classes()" },
  template: `
    <!-- The page scrolls with the wheel; zoom with a pinch, Ctrl or ⌘ and the wheel, or the buttons. -->
    <div
      #paneRef
      [class]="cn('relative isolate size-full touch-none overflow-hidden', holding() ? 'cursor-grabbing' : 'cursor-grab')"
      (pointerdown)="onPointerDown($event)"
      (pointermove)="onPointerMove($event)"
      (pointerup)="onPointerUp($event)"
      (pointercancel)="onPointerUp($event)"
      (scroll)="$any($event.target).scrollTo(0, 0)"
    >
      <svg aria-hidden="true" class="pointer-events-none absolute inset-0 size-full">
        <pattern
          [attr.id]="id + '-dots'"
          [attr.x]="view().x % (20 * view().zoom)"
          [attr.y]="view().y % (20 * view().zoom)"
          [attr.width]="20 * view().zoom"
          [attr.height]="20 * view().zoom"
          patternUnits="userSpaceOnUse"
        >
          <circle [attr.cx]="10 * view().zoom" [attr.cy]="10 * view().zoom" [attr.r]="0.75 * view().zoom" class="fill-line-strong"></circle>
        </pattern>
        <rect width="100%" height="100%" [attr.fill]="'url(#' + id + '-dots)'"></rect>
      </svg>
      <div
        [class]="
          cn(
            'absolute top-0 left-0 origin-top-left',
            !ready() && 'invisible',
            smooth() && 'transition-transform duration-(--duration-slow) ease-out'
          )
        "
        [style]="{ transform: 'translate(' + view().x + 'px, ' + view().y + 'px) scale(' + view().zoom + ')' }"
      >
        <svg aria-hidden="true" width="1" height="1" class="pointer-events-none absolute overflow-visible">
          <defs>
            <marker [attr.id]="id + '-arrow'" viewBox="-10 -10 20 20" markerWidth="12.5" markerHeight="12.5" orient="auto-start-reverse">
              <polyline
                points="-5,-4 0,0 -5,4"
                fill="none"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="stroke-line-strong"
              ></polyline>
            </marker>
          </defs>
          @for (edge of edges(); track edge.id) {
            <path
              [attr.d]="edge.path"
              fill="none"
              stroke-width="1.5"
              [attr.marker-end]="edge.state ? null : 'url(#' + id + '-arrow)'"
              [attr.stroke-dasharray]="edge.state === 'running' ? '6 5' : null"
              [class]="
                cn(
                  'stroke-line-strong transition-[stroke] duration-(--duration-slow)',
                  edge.state === 'done' && 'stroke-success',
                  edge.state === 'running' && 'animate-[liteds-flow_600ms_linear_infinite] stroke-link motion-reduce:animate-none'
                )
              "
            ></path>
          }
        </svg>
        @for (edge of edges(); track edge.id) {
          @if (edge.label) {
            <span
              class="absolute -translate-x-1/2 -translate-y-1/2 rounded-sm bg-surface px-1 text-caption whitespace-nowrap text-fg-muted"
              [style]="{ left: edge.at.x + 'px', top: edge.at.y + 'px' }"
              >{{ edge.label }}</span
            >
          }
        }
        @for (node of nodes(); track node.id) {
          <div
            role="button"
            tabindex="0"
            [attr.data-id]="node.id"
            [attr.aria-label]="node.name"
            [attr.aria-pressed]="node.id === value()"
            [attr.aria-describedby]="id + '-hint'"
            (keydown)="onKeyDown($event, node.id)"
            (focus)="show(node.id, $event)"
            class="absolute rounded-lg select-none"
            [style]="{ width: WIDTH + 'px', height: HEIGHT + 'px', transform: 'translate(' + node.at.x + 'px, ' + node.at.y + 'px)' }"
          >
            <div liteWorkflowCanvasStep [step]="node.step" [down]="down()" [chosen]="node.id === value()"></div>
          </div>
        }
      </div>
    </div>
    <div class="absolute bottom-3 left-3 flex rounded-md border border-line bg-bg shadow-sm">
      <button liteIconButton size="sm" [aria-label]="l().zoomOut" (click)="zoomBy(1 / 1.2)">
        <svg [liteIcon]="minusStrokeIcon"></svg>
      </button>
      <button liteIconButton size="sm" [aria-label]="l().zoomIn" (click)="zoomBy(1.2)"><svg [liteIcon]="plusStrokeIcon"></svg></button>
      <button liteIconButton size="sm" [aria-label]="l().fit" (click)="fit(true)"><svg [liteIcon]="frameCornersStrokeIcon"></svg></button>
    </div>
    <span [attr.id]="id + '-hint'" hidden>{{ onStepMove() ? l().moveHint : l().hint }}</span>
  `,
})
export class WorkflowCanvas {
  readonly steps = input.required<WorkflowStep[]>();
  readonly links = input.required<WorkflowLink[]>();
  readonly direction = input<"right" | "down">("right");
  /** Id of the chosen step. */
  readonly value = model<string>();
  /** Lets people drag the steps. Called with the new place. */
  readonly onStepMove = input<((id: string, position: Point) => void) | undefined>();
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly id = uid();
  private readonly paneRef = viewChild<unknown, ElementRef<HTMLElement>>("paneRef", { read: ElementRef });
  private readonly pane = elementOf(this.paneRef);
  protected readonly down = computed(() => this.direction() === "down");
  /** Where people dragged a step to. It counts until the direction changes. */
  private readonly moved = linkedSignal<boolean, Record<string, Point>>({ source: () => this.down(), computation: () => ({}) });
  private readonly spots = computed(() => layout(this.steps(), this.links(), this.down()));
  protected readonly nodes = computed(() => {
    const byId = new Map(this.steps().map((step) => [step.id, step]));
    const l = this.l();
    return this.steps().map((step) => {
      const next = this.links()
        .filter((link) => link.from === step.id)
        .flatMap((link) => byId.get(link.to)?.title ?? []);
      return {
        id: step.id,
        step,
        at: (this.drag()?.id === step.id ? this.drag()?.at : step.position) ??
          this.moved()[step.id] ??
          this.spots().get(step.id) ?? { x: 0, y: 0 },
        name: [step.title, step.details, l.status[step.status ?? "pending"], next.length ? l.next(next) : ""].filter(Boolean).join(", "),
      };
    });
  });
  protected readonly edges = computed(() => {
    const byId = new Map(this.nodes().map((node) => [node.id, node]));
    return this.links().flatMap((link) => {
      const [a, b] = [byId.get(link.from), byId.get(link.to)];
      if (!a || !b) return [];
      const [from, to] = [a.step.status ?? "pending", b.step.status ?? "pending"];
      const running = from === "done" && (to === "running" || to === "waiting");
      const { path, label: at } = this.down()
        ? route({ x: a.at.x + WIDTH / 2, y: a.at.y + HEIGHT }, { x: b.at.x + WIDTH / 2, y: b.at.y }, true)
        : route({ x: a.at.x + WIDTH, y: a.at.y + HEIGHT / 2 }, { x: b.at.x, y: b.at.y + HEIGHT / 2 }, false);
      return [
        {
          id: `${link.from}-${link.to}`,
          label: link.label,
          path,
          at,
          state: running ? "running" : from === "done" && to === "done" ? "done" : null,
        },
      ];
    });
  });

  protected readonly view = signal({ x: 0, y: 0, zoom: 1 });
  /** The steps stay hidden until they are in their place. */
  protected readonly ready = signal(false);
  protected readonly smooth = signal(false);
  protected readonly holding = signal(false);
  private readonly drag = signal<{ id: string; at: Point } | null>(null);
  private readonly pointers = new Map<number, Point>();
  private press: { id: string | null; from: Point; start: Point; moved: boolean } | null = null;

  constructor() {
    const document = inject(DOCUMENT);
    if (!document.getElementById("liteds-workflow-canvas")) {
      const style = document.createElement("style");
      style.id = "liteds-workflow-canvas";
      style.textContent = STYLES;
      document.head.appendChild(style);
    }
    afterRenderEffect((onCleanup) => {
      const pane = this.pane();
      if (!pane) return;
      const onWheel = (event: WheelEvent) => {
        if (!event.ctrlKey && !event.metaKey) return;
        event.preventDefault();
        const box = pane.getBoundingClientRect();
        this.zoomBy(2 ** (-event.deltaY * 0.01), { x: event.clientX - box.left, y: event.clientY - box.top }, false);
      };
      pane.addEventListener("wheel", onWheel, { passive: false });
      const size = new ResizeObserver(() => !untracked(this.ready) && this.fit(false));
      size.observe(pane);
      onCleanup(() => {
        pane.removeEventListener("wheel", onWheel);
        size.disconnect();
      });
    });
  }

  /** Shows every step. */
  protected fit(smooth: boolean) {
    const pane = untracked(this.pane);
    const nodes = untracked(this.nodes);
    if (!pane?.clientWidth || !pane.clientHeight || !nodes.length) return;
    const [left, top] = [Math.min(...nodes.map((node) => node.at.x)), Math.min(...nodes.map((node) => node.at.y))];
    const wide = Math.max(...nodes.map((node) => node.at.x)) + WIDTH - left;
    const high = Math.max(...nodes.map((node) => node.at.y)) + HEIGHT - top;
    const zoom = Math.max(ZOOM.min, Math.min(ZOOM.fit, (pane.clientWidth - EDGE * 2) / wide, (pane.clientHeight - EDGE * 2) / high));
    this.smooth.set(smooth && !isCalm());
    this.view.set({ x: (pane.clientWidth - wide * zoom) / 2 - left * zoom, y: (pane.clientHeight - high * zoom) / 2 - top * zoom, zoom });
    this.ready.set(true);
  }
  /** Zooms around a point of the canvas, its middle by default. */
  protected zoomBy(by: number, around?: Point, smooth = true) {
    const pane = this.pane();
    if (!pane) return;
    const { x, y } = around ?? { x: pane.clientWidth / 2, y: pane.clientHeight / 2 };
    const old = this.view();
    const zoom = Math.max(ZOOM.min, Math.min(ZOOM.max, old.zoom * by));
    this.smooth.set(smooth && !isCalm());
    this.view.set({ x: x - ((x - old.x) * zoom) / old.zoom, y: y - ((y - old.y) * zoom) / old.zoom, zoom });
  }
  /** A step that gets the focus with the keyboard comes into view. */
  protected show(id: string, event: FocusEvent) {
    const pane = this.pane();
    const node = this.nodes().find((item) => item.id === id);
    if (!pane || !node || !(event.target as HTMLElement).matches(":focus-visible")) return;
    const { x, y, zoom } = this.view();
    const [left, top] = [node.at.x * zoom + x, node.at.y * zoom + y];
    if (left >= 0 && top >= 0 && left + WIDTH * zoom <= pane.clientWidth && top + HEIGHT * zoom <= pane.clientHeight) return;
    this.smooth.set(!isCalm());
    this.view.set({
      x: pane.clientWidth / 2 - (node.at.x + WIDTH / 2) * zoom,
      y: pane.clientHeight / 2 - (node.at.y + HEIGHT / 2) * zoom,
      zoom,
    });
  }

  protected onPointerDown(event: PointerEvent) {
    if (event.button !== 0) return;
    const pane = event.currentTarget as HTMLElement;
    this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    this.smooth.set(false);
    if (this.pointers.size > 1) {
      this.press = null;
      this.drag.set(null);
      pane.setPointerCapture(event.pointerId);
      return;
    }
    const id = (event.target as HTMLElement).closest<HTMLElement>("[data-id]")?.dataset["id"] ?? null;
    const node = this.nodes().find((item) => item.id === id);
    const { x, y } = this.view();
    this.press = { id, from: { x: event.clientX, y: event.clientY }, start: node && this.onStepMove() ? node.at : { x, y }, moved: false };
  }
  protected onPointerMove(event: PointerEvent) {
    const before = this.pointers.get(event.pointerId);
    if (!before) return;
    const now = { x: event.clientX, y: event.clientY };
    if (this.pointers.size === 2) {
      const other = [...this.pointers].find(([id]) => id !== event.pointerId)?.[1];
      this.pointers.set(event.pointerId, now);
      if (!other) return;
      const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
      const length = (point: Point) => Math.hypot(point.x - other.x, point.y - other.y) || 1;
      this.view.update((view) => ({ ...view, x: view.x + (now.x - before.x) / 2, y: view.y + (now.y - before.y) / 2 }));
      this.zoomBy(length(now) / length(before), { x: (now.x + other.x) / 2 - box.left, y: (now.y + other.y) / 2 - box.top }, false);
      return;
    }
    this.pointers.set(event.pointerId, now);
    const { press } = this;
    if (!press) return;
    const by = { x: now.x - press.from.x, y: now.y - press.from.y };
    if (!press.moved) {
      if (Math.hypot(by.x, by.y) < 4) return;
      press.moved = true;
      (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
      this.holding.set(true);
    }
    const { zoom } = this.view();
    if (press.id && this.onStepMove())
      this.drag.set({ id: press.id, at: { x: press.start.x + by.x / zoom, y: press.start.y + by.y / zoom } });
    else this.view.set({ x: press.start.x + by.x, y: press.start.y + by.y, zoom });
  }
  protected onPointerUp(event: PointerEvent) {
    if (!this.pointers.delete(event.pointerId)) return;
    const { press } = this;
    this.press = null;
    this.holding.set(false);
    const drag = this.drag();
    this.drag.set(null);
    if (event.type === "pointercancel" || !press?.id) return;
    if (drag) this.move(drag.id, drag.at);
    else if (!press.moved) this.value.set(press.id);
  }
  private move(id: string, at: Point) {
    this.moved.update((moved) => ({ ...moved, [id]: at }));
    this.onStepMove()?.(id, at);
  }
  protected onKeyDown(event: KeyboardEvent, id: string) {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    const node = this.nodes().find((item) => item.id === id);
    if (event.key === "Enter" || event.key === " ") this.value.set(id);
    else if (step && node && this.onStepMove() && this.value() === id) {
      const far = event.shiftKey ? 20 : 5;
      this.move(id, { x: node.at.x + step[0] * far, y: node.at.y + step[1] * far });
    } else return;
    event.preventDefault();
  }

  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("relative h-full min-h-60 w-full overflow-hidden rounded-xl border border-line bg-surface", this.userClass()),
  );
  protected readonly cn = cn;
  protected readonly WIDTH = WIDTH;
  protected readonly HEIGHT = HEIGHT;
  protected readonly minusStrokeIcon = minusStrokeIcon;
  protected readonly plusStrokeIcon = plusStrokeIcon;
  protected readonly frameCornersStrokeIcon = frameCornersStrokeIcon;
}
