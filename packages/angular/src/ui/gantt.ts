import { booleanAttribute, Component, computed, ElementRef, input, linkedSignal, model, signal, viewChild } from "@angular/core";
import { cn } from "@/lib/cn";
import { elementOf, watchDrawn } from "@/lib/reactive";
import { addDays, type DataTone, dayKey, daysBetween, parseLocal, startOfWeek, THIN_SPACES, toneSoft, toneSolid } from "./data-utils";
import { fill } from "./input-utils";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group";

const LABELS = {
  chart: "Schedule",
  tasks: "Tasks",
  zoom: "Zoom",
  day: "Days",
  week: "Weeks",
  month: "Months",
  today: "Today",
  bar: "{name}, {start} to {end}",
  progress: "{percent}% done",
  after: "after {names}",
  help: "Arrow keys move the task by a day. With Shift, they change its end.",
  moved: "{name}, {start} to {end}",
};

export type GanttZoom = "day" | "week" | "month";

const SCALES = ["day", "week", "month"] as const;

export type GanttTask = {
  id: string;
  name: string;
  /** First and last day, such as "2026-12-25". */
  start: string;
  end: string;
  tone?: DataTone;
  /** From 0 to 100. */
  progress?: number;
  /** Ids of the tasks that must be done first. A line runs from each of them. */
  after?: string[];
  /** Tasks with the same group sit under one heading. */
  group?: string;
  /** One day that matters, drawn as a diamond. */
  milestone?: boolean;
};

const DAY = { day: 40, week: 16, month: 5 };

const ROW = 44;

const shift = (task: GanttTask, part: "move" | "end", days: number): GanttTask => {
  const [start, end] = [parseLocal(task.start), parseLocal(task.end)];
  if (part === "move" || task.milestone) return { ...task, start: dayKey(addDays(start, days)), end: dayKey(addDays(end, days)) };
  return { ...task, end: dayKey(addDays(end, Math.max(days, daysBetween(end, start)))) };
};

/**
 * Tasks as bars on a line of days, with what waits for what. Drag a bar to move it, drag its end to make it longer, or do
 * both with the arrow keys.
 */
@Component({
  selector: "[liteGantt]",
  imports: [ToggleGroup, ToggleGroupItem],
  host: { "data-slot": "gantt", "[attr.aria-label]": "ariaLabel() ?? l().chart", "[class]": "classes()" },
  template: `
    <div class="flex items-center justify-between gap-3 border-b border-line p-3">
      <h3 class="pl-1 text-small font-semibold text-fg">{{ l().chart }}</h3>
      <div
        liteToggleGroup
        type="single"
        size="sm"
        [aria-label]="l().zoom"
        [value]="zoom()"
        (valueChange)="$event ? zoom.set($any($event)) : null"
      >
        @for (item of SCALES; track item) {
          <button liteToggleGroupItem [value]="item">{{ l()[item] }}</button>
        }
      </div>
    </div>
    <div #boxRef role="region" [attr.aria-label]="l().chart" tabindex="0" class="overflow-x-auto overscroll-x-contain -outline-offset-2">
      <div class="flex w-max min-w-full">
        <ul role="list" [attr.aria-label]="l().tasks" class="sticky left-0 z-30 w-28 shrink-0 border-r border-line bg-bg @min-[40rem]:w-52">
          <li aria-hidden="true" class="h-14 border-b border-line"></li>
          @for (row of rows(); track "heading" in row ? "heading-" + row.heading : row.task.id) {
            @if ("heading" in row) {
              <li [style]="{ height: ROW + 'px' }" class="flex items-end px-3 pb-2 text-caption font-semibold text-fg-muted">
                <span class="truncate">{{ row.heading }}</span>
              </li>
            } @else {
              <li [style]="{ height: ROW + 'px' }" class="flex items-center gap-2 px-3 text-small text-fg">
                <span aria-hidden="true" [class]="cn('size-2 shrink-0 rounded-full', toneSolid[row.task.tone ?? 'blue'])"></span>
                <span class="truncate" [attr.title]="row.task.name">{{ row.task.name }}</span>
              </li>
            }
          }
        </ul>
        <div class="relative shrink-0" [style]="{ width: total() * width() + 'px', height: 56 + rows().length * ROW + 'px' }">
          <div aria-hidden="true" class="absolute inset-x-0 top-0 h-14 border-b border-line text-caption text-fg-muted">
            @if (zoom() !== "month") {
              @for (day of months(); track dayKey(day); let i = $index) {
                @if ((months()[i + 1] ? x(months()[i + 1]) : total() * width()) - x(day) > 24) {
                  <span
                    class="absolute top-2 truncate px-1.5 font-medium text-fg"
                    [style]="{ left: x(day) + 'px', width: (months()[i + 1] ? x(months()[i + 1]) : total() * width()) - x(day) + 'px' }"
                    >{{
                      (months()[i + 1] ? x(months()[i + 1]) : total() * width()) - x(day) > 110 ? monthName()(day) : monthShort()(day)
                    }}</span
                  >
                }
              }
            }
            <!-- The Today label takes the place of the dates under it. -->
            @for (day of ticks().filter((day) => Math.abs(x(day) + (zoom() === 'day' ? 0 : 12) - x(now())) > 32); track dayKey(day)) {
              <span
                [class]="cn('absolute bottom-1.5 tabular-nums', zoom() === 'day' ? 'text-center' : 'px-1.5')"
                [style]="{ left: x(day) + 'px', width: zoom() === 'day' ? width() + 'px' : undefined }"
                >{{ zoom() === "month" ? monthShort()(day) : day.getDate() }}</span
              >
            }
          </div>
          <div aria-hidden="true" class="absolute inset-x-0 top-14 bottom-0">
            @if (zoom() !== "month") {
              @for (day of days().filter((day) => day.getDay() === 6); track dayKey(day)) {
                <span class="absolute inset-y-0 bg-surface" [style]="{ left: x(day) + 'px', width: width() * 2 + 'px' }"></span>
              }
            }
            @for (day of ticks(); track dayKey(day)) {
              <span class="absolute inset-y-0 w-px bg-line" [style]="{ left: x(day) + 'px' }"></span>
            }
          </div>
          @if (daysBetween(from(), now()) >= 0 && daysBetween(now(), to()) >= 0) {
            <div
              aria-hidden="true"
              class="absolute top-9 bottom-0 z-10 w-0.5 -translate-x-1/2 bg-danger"
              [style]="{ left: x(now()) + width() / 2 + 'px' }"
            >
              <span
                class="absolute top-0 left-1/2 -translate-x-1/2 rounded-sm bg-danger-solid px-1.5 py-0.5 text-caption-sm font-medium whitespace-nowrap text-primary-fg"
                >{{ l().today }}</span
              >
            </div>
          }
          <svg aria-hidden="true" class="absolute top-14 left-0 size-full overflow-visible" fill="none">
            @for (line of lines(); track line.id) {
              <g class="stroke-fg-muted">
                <path [attr.d]="line.path" stroke-width="1.25" stroke-linejoin="round"></path>
                <path [attr.d]="line.head" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"></path>
              </g>
            }
          </svg>
          <ul role="list" class="absolute inset-x-0 top-14">
            @for (task of live(); track task.id) {
              <li
                class="absolute flex items-center"
                [style]="{ top: (top().get(task.id) ?? 0) + 8 + 'px', left: span(task).left + 'px', height: ROW - 16 + 'px' }"
              >
                <button
                  type="button"
                  [attr.aria-label]="[ fill(l().bar, { name: task.name, start: short()(parseLocal(task.start)), end: short()(parseLocal(task.end)) }), task.progress !== undefined && fill(l().progress, { percent: task.progress }), (task.after ?? []).flatMap((id) => live().find((item) => item.id === id)?.name ?? []).length > 0 && fill(l().after, { names: (task.after ?? []).flatMap((id) => live().find((item) => item.id === id)?.name ?? []).join(', '), }), ] .filter(Boolean) .join(', ')"
                  [attr.aria-description]="readOnly() ? undefined : l().help"
                  (pointerdown)="grab($event, task, 'move')"
                  (pointermove)="pull($event)"
                  (pointerup)="drop()"
                  (pointercancel)="drag.set(null)"
                  (keydown)="onKeyDown($event, task)"
                  (click)="!moved ? onTaskSelect()?.(task) : null"
                  [style]="{ width: (task.milestone ? 28 : span(task).right - span(task).left) + 'px' }"
                  [class]="
                    cn(
                      'relative flex h-7 items-center text-caption font-medium select-none',
                      readOnly() ? (onTaskSelect() ? 'cursor-pointer' : 'cursor-default') : 'cursor-grab touch-pan-y',
                      drag()?.id === task.id && 'cursor-grabbing',
                      task.milestone
                        ? 'justify-center'
                        : cn('overflow-hidden rounded-sm', toneSoft[task.tone ?? 'blue'], drag()?.id === task.id && 'shadow-md')
                    )
                  "
                >
                  @if (task.milestone) {
                    <span aria-hidden="true" [class]="cn('size-4 rotate-45 rounded-sm', toneSolid[task.tone ?? 'blue'])"></span>
                  } @else {
                    <span
                      aria-hidden="true"
                      [class]="cn('absolute inset-y-0 left-0 opacity-25', toneSolid[task.tone ?? 'blue'])"
                      [style]="{ width: (task.progress ?? 0) + '%' }"
                    ></span>
                    @if ((span(task).right - span(task).left) / 7.5 > task.name.length + 2) {
                      <span class="relative truncate px-2">{{ task.name }}</span>
                    }
                  }
                </button>
                @if (!readOnly() && !task.milestone) {
                  <span
                    aria-hidden="true"
                    (pointerdown)="grab($event, task, 'end')"
                    (pointermove)="pull($event)"
                    (pointerup)="drop()"
                    (pointercancel)="drag.set(null)"
                    class="absolute top-0 flex h-7 w-3 cursor-ew-resize touch-none items-center justify-center"
                    [style]="{ left: span(task).right - span(task).left - 8 + 'px' }"
                  >
                    <span [class]="cn('h-3 w-0.5 rounded-full', toneSolid[task.tone ?? 'blue'])"></span>
                  </span>
                }
              </li>
            }
          </ul>
        </div>
      </div>
    </div>
    <span role="status" class="sr-only">{{ said() }}</span>
  `,
})
export class Gantt {
  protected readonly SCALES = SCALES;
  readonly tasks = model<GanttTask[]>([]);
  readonly zoom = model<GanttZoom>("week");
  readonly onTaskSelect = input<((task: GanttTask) => void) | undefined>();
  /** Today, as "2026-12-25". Pass it when the page is rendered on a server. */
  readonly today = input<string>();
  /** Tasks can't be moved. */
  readonly readOnly = input(false, { transform: booleanAttribute });
  readonly locale = input("en-US");
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly now = linkedSignal(() => parseLocal(this.today() ?? dayKey(new Date())));
  protected readonly said = signal("");
  /** The bar under the pointer and how many days it has moved. */
  protected readonly drag = signal<{ id: string; part: "move" | "end"; x: number; days: number } | null>(null);
  protected moved = false;
  private readonly boxRef = viewChild<unknown, ElementRef<HTMLDivElement>>("boxRef", { read: ElementRef });
  protected readonly box = elementOf(this.boxRef);
  protected readonly width = computed(() => DAY[this.zoom()]);
  protected write(options: Intl.DateTimeFormatOptions) {
    return (date: Date) => new Intl.DateTimeFormat(this.locale(), options).format(date).replace(THIN_SPACES, " ");
  }
  protected readonly short = computed(() => this.write({ day: "numeric", month: "short" }));
  protected readonly monthName = computed(() => this.write({ month: "long", year: "numeric" }));
  protected readonly monthShort = computed(() => this.write({ month: "short" }));
  protected readonly live = computed(() => {
    const held = this.drag();
    return held ? this.tasks().map((task) => (task.id === held.id ? shift(task, held.part, held.days) : task)) : this.tasks();
  });
  protected change(id: string, part: "move" | "end", days: number) {
    const next = this.tasks().map((task) => (task.id === id ? shift(task, part, days) : task));
    this.tasks.set(next);
    const task = next.find((item) => item.id === id);
    if (task)
      this.said.set(
        fill(this.l().moved, {
          name: task.name,
          start: this.short()(parseLocal(task.start)),
          end: this.short()(parseLocal(task.end)),
        }),
      );
  }
  // The days in view: whole weeks around the tasks. They follow the saved tasks, so nothing jumps during a drag.
  protected readonly firsts = computed(() => this.tasks().map((task) => parseLocal(task.start).getTime()));
  protected readonly lasts = computed(() => this.tasks().map((task) => parseLocal(task.end).getTime()));
  protected readonly from = computed(() =>
    startOfWeek(addDays(this.firsts().length ? new Date(Math.min(...this.firsts())) : this.now(), -3), 1),
  );
  protected readonly to = computed(() =>
    addDays(startOfWeek(addDays(this.lasts().length ? new Date(Math.max(...this.lasts())) : this.now(), 10), 1), 6),
  );
  protected readonly total = computed(() => daysBetween(this.from(), this.to()) + 1);
  protected x(date: Date) {
    return daysBetween(this.from(), date) * this.width();
  }
  protected readonly days = computed(() => Array.from({ length: this.total() }, (_, i) => addDays(this.from(), i)));
  protected readonly months = computed(() => this.days().filter((day, i) => i === 0 || day.getDate() === 1));
  protected readonly ticks = computed(() =>
    this.zoom() === "day"
      ? this.days()
      : this.zoom() === "week"
        ? this.days().filter((day) => day.getDay() === 1)
        : this.days().filter((day) => day.getDate() === 1),
  );
  // Rows: a heading before each group, then its tasks.
  protected readonly rows = computed(() =>
    this.live().flatMap((task, i): ({ heading: string } | { task: GanttTask })[] =>
      task.group && task.group !== this.live()[i - 1]?.group ? [{ heading: task.group }, { task }] : [{ task }],
    ),
  );
  protected readonly top = computed(
    () => new Map(this.rows().map((row, i) => ["task" in row ? row.task.id : `heading-${row.heading}`, i * ROW])),
  );
  protected span(task: GanttTask) {
    const left = this.x(parseLocal(task.start));
    return { left, right: this.x(parseLocal(task.end)) + this.width() };
  }
  /** The arrows from a task to the ones that wait for it. */
  protected readonly lines = computed(() =>
    this.live().flatMap((task) =>
      (task.after ?? []).flatMap((id) => {
        const before = this.live().find((item) => item.id === id);
        if (!before) return [];
        const [x1, x2] = [this.span(before).right, this.span(task).left];
        const [y1, y2] = [(this.top().get(id) ?? 0) + ROW / 2, (this.top().get(task.id) ?? 0) + ROW / 2];
        const path =
          x2 - x1 >= 16
            ? `M${x1} ${y1}H${x1 + 8}V${y2}H${x2 - 3}`
            : `M${x1} ${y1}h8V${y1 + ((y2 > y1 ? 1 : -1) * ROW) / 2}H${x2 - 10}V${y2}H${x2 - 3}`;
        return [{ id: `${id}-${task.id}`, path, head: `M${x2 - 6} ${y2 - 3}l4 3l-4 3` }];
      }),
    ),
  );
  protected grab(event: PointerEvent, task: GanttTask, part: "move" | "end") {
    if (this.readOnly() || event.button !== 0) return;
    event.stopPropagation();
    this.moved = false;
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    this.drag.set({ id: task.id, part, x: event.clientX, days: 0 });
  }
  protected pull(event: PointerEvent) {
    const drag = this.drag();
    if (!drag) return;
    const days = Math.round((event.clientX - drag.x) / this.width());
    if (days !== 0) this.moved = true;
    if (days !== drag.days) this.drag.set({ ...drag, days });
  }
  protected drop() {
    const drag = this.drag();
    if (drag?.days) this.change(drag.id, drag.part, drag.days);
    this.drag.set(null);
  }
  protected onKeyDown(event: KeyboardEvent, task: GanttTask) {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!by || this.readOnly()) return;
    event.preventDefault();
    this.change(task.id, event.shiftKey ? "end" : "move", by);
  }
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("@container w-full overflow-hidden rounded-lg border border-line bg-bg text-left", this.userClass()),
  );
  protected readonly ROW = ROW;
  protected readonly cn = cn;
  protected readonly toneSolid = toneSolid;
  protected readonly dayKey = dayKey;
  protected readonly Math = Math;
  protected readonly daysBetween = daysBetween;
  protected readonly fill = fill;
  protected readonly parseLocal = parseLocal;
  protected readonly Boolean = Boolean;
  protected readonly toneSoft = toneSoft;
  constructor() {
    watchDrawn(this.zoom, () => {
      const el = this.box();
      if (el) el.scrollLeft = Math.max(0, this.x(this.now()) - 80);
      // Only when the scale changes: scrolling belongs to the reader.
    });
  }
}
