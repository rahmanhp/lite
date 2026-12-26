import { NgTemplateOutlet } from "@angular/common";
import {
  booleanAttribute,
  Component,
  computed,
  contentChild,
  Directive,
  input,
  numberAttribute,
  type Signal,
  signal,
  TemplateRef,
} from "@angular/core";
import { cn } from "@/lib/cn";
import { type Content, Render } from "@/lib/render";
import { type ChartFormat, percent } from "./chart-utils";

/**
 * Shared parts of the chart components: the card with its title, legend and table, the axes, and the plot that shows
 * the values of a mark on hover, on touch and with the arrow keys. Everything is placed in percent, so a chart is
 * complete in the server's HTML and needs no measuring.
 */
const LABELS = {
  /** Read after the title when the plot gets focus. */
  hint: "Use the arrow keys to read the values",
  name: "Name",
  value: "Value",
  total: "Total",
};

export type ChartLabels = typeof LABELS;

export const chartLabels = (labels?: Partial<ChartLabels>): ChartLabels => ({ ...LABELS, ...labels });

export type ChartTableData = { columns: string[]; rows: { label: string; cells: string[] }[] };

export type LegendItem = { label: string; tone: string; value?: string };

/** A mark or a position on the axis that can be read: where its tooltip sits (in percent of the plot) and what it says. */
export type ChartPoint = { x: number; y: number; label: string; rows: { label?: string; value: string; tone?: string }[] };

const NEAR = 32;

export type AxisLabel = { at: number; text: string };

const MAX_ACROSS = 7;

/** Width in pixels that a row of labels needs, and what to do with the labels in a plot that is narrower. */
const THIN = [
  { upTo: 200, hide: "", grow: "" },
  { upTo: 256, hide: "@max-[16rem]:hidden", grow: "@max-[16rem]:max-w-[calc(var(--room)*2)]" },
  { upTo: 336, hide: "@max-[21rem]:hidden", grow: "@max-[21rem]:max-w-[calc(var(--room)*2)]" },
  { upTo: Infinity, hide: "@max-[31rem]:hidden", grow: "@max-[31rem]:max-w-[calc(var(--room)*2)]" },
];

/** Numbers on the left and labels underneath. Long rows of labels show every second, third… one. */
@Component({
  selector: "[liteChartAxes]",
  host: { class: "grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 pt-1.5 text-caption text-fg-muted" },
  template: `
    <div aria-hidden="true" class="flex flex-col-reverse justify-between text-right tabular-nums" [style]="{ height: height() + 'px' }">
      @for (tick of ticks(); track tick) {
        <span class="flex h-0 items-center justify-end">{{ tickFormat()(tick) }}</span>
      }
    </div>
    <div class="relative" [style]="{ height: height() + 'px' }">
      <ng-content />
    </div>
    <div aria-hidden="true" class="relative col-start-2 h-4 @container">
      @for (label of shown(); track $index; let i = $index) {
        <span
          [class]="cn('absolute max-w-(--room) truncate text-center', i % 2 === 1 ? hideGrow().hide : hideGrow().grow)"
          [style]="{ '--room': room() + '%', left: label.at + '%', translate: label.at < 3 ? undefined : label.at > 97 ? '-100%' : '-50%' }"
          >{{ label.text }}</span
        >
      }
    </div>
  `,
})
export class ChartAxes {
  /** Ticks of the vertical axis, lowest first and evenly spaced. */
  readonly ticks = input.required<number[]>();
  readonly tickFormat = input.required<(value: number) => string>();
  /** Labels under the plot, placed in percent. */
  readonly across = input.required<AxisLabel[]>();
  /** Height of the plot in pixels. */
  readonly height = input.required<number>();
  /** Leaves out every other label where they do not fit. For points in time, not for names. */
  readonly thin = input(false, { transform: booleanAttribute });
  protected readonly every = computed(() => Math.ceil(this.across().length / MAX_ACROSS));
  protected readonly room = computed(() => (100 / Math.max(this.across().length, 1)) * this.every());
  protected readonly shown = computed(() => this.across().filter((_, i) => i % this.every() === 0));
  protected readonly longest = computed(() => Math.max(0, ...this.shown().map((label) => label.text.length)));
  protected readonly hideGrow = computed(
    () => THIN.find(({ upTo }) => !this.thin() || this.shown().length * (this.longest() * 6.2 + 10) <= upTo) ?? THIN[0],
  );
  protected readonly cn = cn;
}

/** The column behind the active band of a bar-like chart: `@if (active !== null) { <div liteChartBand …></div> }`. */
@Directive({
  selector: "[liteChartBand]",
  host: {
    class: "absolute inset-y-0 rounded-sm bg-muted",
    "[style.left.%]": "(index() / count()) * 100",
    "[style.width.%]": "100 / count()",
  },
})
export class ChartBand {
  readonly index = input.required<number>();
  readonly count = input.required<number>();
}

/** What every chart in a card shares: the title, the classes and the table. Its template is `chartStart + … + chartEnd`. */
@Directive({ host: { "[attr.title]": "null", "[class]": "classes()" } })
export abstract class ChartCard {
  /** Says what the chart measures, such as "Visitors". */
  readonly title = input.required<string>();
  /** One line under the title, such as the period. */
  readonly description = input<Content>();
  /** Shows the table with the numbers under the chart. Screen readers always get it. */
  readonly showTable = input(false, { transform: booleanAttribute });
  readonly userClass = input("", { alias: "class" });
  /** Every number of the chart. */
  protected abstract readonly table: Signal<ChartTableData>;
  protected readonly classes = computed(() =>
    cn("relative flex w-full max-w-100 min-w-0 flex-col gap-4 rounded-lg border border-line bg-bg p-5 text-left", this.userClass()),
  );
  protected readonly cn = cn;
}

/** Start of the template of a chart: its title. Needs `Render` in the imports. */
export const chartStart = `

    <figcaption class="flex flex-col gap-0.5">
      <span class="text-small font-semibold text-fg">{{ title() }}</span>
      @if (description()) {
        <span class="text-caption text-fg-muted">
          <ng-container *liteRender="description(); let text">{{ text }}</ng-container>
        </span>
      }
    </figcaption>
`;

/** End of the template of a chart: the table with the numbers. */
export const chartEnd = `
    <div [class]="showTable() ? 'overflow-x-auto' : 'sr-only'">
      <table class="w-full text-caption text-fg-muted">
        <caption class="sr-only">{{ title() }}</caption>
        <thead>
          <tr class="border-b border-line">
            @for (column of table().columns; track $index; let i = $index) {
              <th scope="col" [class]="cn('py-1.5 font-medium', i === 0 ? 'pr-3 text-left' : 'pl-3 text-right')">{{ column }}</th>
            }
          </tr>
        </thead>
        <tbody>
          @for (row of table().rows; track $index; let i = $index) {
            <tr class="border-b border-line last:border-0">
              <th scope="row" class="py-1.5 pr-3 text-left font-regular text-fg">{{ row.label }}</th>
              @for (cell of row.cells; track $index; let j = $index) {
                <td class="py-1.5 pl-3 text-right tabular-nums">{{ cell }}</td>
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
`;

/** The card on its own, for a chart that you draw yourself. */
@Component({
  selector: "figure[liteChartFrame]",
  imports: [Render],
  template: chartStart + "<ng-content />" + chartEnd,
})
export class ChartFrame extends ChartCard {
  readonly table = input.required<ChartTableData>();
}

/** Hairlines at the ticks; the one at zero is stronger. */
@Component({
  selector: "lite-chart-grid",
  host: { class: "contents" },
  template: `
    @for (tick of ticks(); track tick) {
      <div
        [class]="cn('absolute inset-x-0 h-px', tick === 0 ? 'bg-line-strong' : 'bg-line')"
        [style]="{ bottom: percent(tick, min(), max()) + '%' }"
      ></div>
    }
  `,
})
export class ChartGrid {
  readonly ticks = input.required<number[]>();
  protected readonly min = computed(() => this.ticks()[0]);
  protected readonly max = computed(() => this.ticks()[this.ticks().length - 1]);
  protected readonly cn = cn;
  protected readonly percent = percent;
}

/** Names of the series; the table says the same, so it is hidden from screen readers. */
@Component({
  selector: "[liteChartLegend]",
  host: { "aria-hidden": "true", "[class]": "classes()" },
  template: `
    @for (item of items(); track $index; let i = $index) {
      <li class="flex min-w-0 items-center gap-1.5">
        <span [class]="cn('size-2 shrink-0 rounded-sm bg-current', item.tone)"></span>
        <span class="min-w-0 flex-1">{{ item.label }}</span>
        @if (item.value) {
          <span class="pl-2 font-medium text-fg tabular-nums">{{ item.value }}</span>
        }
      </li>
    }
  `,
})
export class ChartLegend {
  readonly items = input.required<LegendItem[]>();
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex flex-wrap gap-x-4 gap-y-1.5 text-caption text-fg-muted", this.userClass()));
  protected readonly cn = cn;
}

/** The plot: finds the active point and shows its tooltip. */
@Component({
  selector: "[liteChartPlot]",
  imports: [NgTemplateOutlet],
  host: {
    "[attr.title]": "null",
    role: "group",
    "[attr.aria-label]": "ariaLabel() ?? title() + '. ' + hint()",
    "[attr.tabindex]": "tabindex() ?? 0",
    "data-slot": "chart-plot",
    "(pointermove)": "onPointer($event)",
    "(pointerdown)": "onPointer($event)",
    "(pointerleave)": "state.set(null)",
    "(focusin)": "state.set(state() ?? (points().length ? { index: 0, keys: true } : null))",
    "(focusout)": "state.set(null)",
    "(keydown)": "onKeyDown($event)",
    "[class]": "classes()",
  },
  template: `
    @let point = this.point();
    <div aria-hidden="true" class="contents">
      <ng-container [ngTemplateOutlet]="content()" [ngTemplateOutletContext]="{ active: active() }" />
      @if (point) {
        <div
          data-slot="chart-tooltip"
          class="pointer-events-none absolute z-10 flex w-max max-w-55 flex-col gap-1 rounded-md border border-line bg-bg px-2.5 py-2 text-caption shadow-md"
          [style]="{
            left: point.x + '%',
            top: point.y + '%',
            translate: (point.x < 30 ? '0' : point.x > 70 ? '-100%' : '-50%') + ' ' + (point.y < 12 ? '12px' : 'calc(-100% - 12px)'),
          }"
        >
          <span class="text-fg-muted">{{ point.label }}</span>
          @for (row of point.rows; track $index; let i = $index) {
            <span class="flex items-center gap-2">
              @if (row.tone) {
                <span [class]="cn('h-0.5 w-2.5 shrink-0 rounded-full bg-current', row.tone)"></span>
              }
              <span class="font-semibold text-fg tabular-nums">{{ row.value }}</span>
              @if (row.label) {
                <span class="text-fg-muted">{{ row.label }}</span>
              }
            </span>
          }
        </div>
      }
    </div>
    <span role="status" class="sr-only">
      @if (point && state()?.keys) {
        {{ point.label + ': ' + (point.rows.map((row) => [row.label, row.value].filter(Boolean).join(' ')).join(', ')) }}
      }
    </span>
  `,
})
export class ChartPlot {
  readonly title = input.required<string>();
  readonly hint = input.required<string>();
  readonly points = input.required<ChartPoint[]>();
  /** What the pointer picks: the mark under it (`data-point`), or else the nearest point across, down or both ways. */
  readonly track = input<"mark" | "x" | "y" | "xy">("mark");
  /** How many points the up and down keys move, for a grid. */
  readonly step = input(1, { transform: numberAttribute });
  protected readonly state = signal<{ index: number; keys: boolean } | null>(null);
  protected readonly active = computed(() => {
    const state = this.state();
    return state && state.index < this.points().length ? state.index : null;
  });
  protected readonly point = computed(() => {
    const active = this.active();
    return active === null ? null : this.points()[active];
  });
  protected onPointer(event: PointerEvent) {
    const track = this.track();
    const mark = (event.target as Element).closest("[data-point]");
    let index = mark ? Number(mark.getAttribute("data-point")) : -1;
    if (index < 0 && track !== "mark") {
      const box = (event.currentTarget as HTMLDivElement).getBoundingClientRect();
      const distances = this.points().map((p) => {
        const across = track === "y" ? 0 : (p.x / 100) * box.width - (event.clientX - box.left);
        const down = track === "x" ? 0 : (p.y / 100) * box.height - (event.clientY - box.top);
        return Math.hypot(across, down);
      });
      const nearest = Math.min(...distances);
      if (track !== "xy" || nearest <= NEAR) index = distances.indexOf(nearest);
    }
    this.state.set(index < 0 ? null : { index, keys: false });
  }
  protected onKeyDown(event: KeyboardEvent) {
    const active = this.active();
    if (event.key === "Escape") return this.state.set(null);
    const last = this.points().length - 1;
    const moves: Record<string, number> = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowDown: this.step(),
      ArrowUp: -this.step(),
      Home: -Infinity,
      End: Infinity,
    };
    const move = moves[event.key];
    if (move === undefined || last < 0) return;
    event.preventDefault();
    const next = active === null ? (event.key === "End" ? last : 0) : active + move;
    if (Math.abs(move) === this.step() && this.step() > 1 && (next < 0 || next > last)) return;
    this.state.set({ index: Math.min(last, Math.max(0, next)), keys: true });
  }
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly tabindex = input<string>(undefined, { alias: "tabindex" });
  /** `<ng-template let-active="active">` inside. */
  protected readonly content = contentChild.required<TemplateRef<unknown>>(TemplateRef);
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("relative touch-pan-y rounded-sm outline-offset-4", this.userClass()));
  protected readonly cn = cn;
  protected readonly Boolean = Boolean;
}
