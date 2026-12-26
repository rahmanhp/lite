import { Component, computed, input } from "@angular/core";
import { cn } from "@/lib/cn";

export type ChartDatum = { label: string; value: number };

const W = 360;

const H = 140;

const GRID = [0, 1, 2, 3];

const BAR = 36;

/**
 * Figma `Web / Chart`: an r12 `bg` card with a title, 140px plot on 4 `line` grid rules, `primary` bars or a 2px
 * `link` line, and a legend. The SVG is decorative; a visually hidden table carries the numbers.
 */
@Component({
  selector: "[liteChart]",
  host: { "[attr.title]": "null", "data-slot": "chart", "[class]": "classes()" },
  template: `
    <figcaption class="text-small font-semibold text-fg">{{ title() }}</figcaption>
    <svg [attr.viewBox]="'0 0 ' + W + ' ' + H" class="h-35 w-full overflow-visible" preserveAspectRatio="none" aria-hidden="true">
      @for (i of GRID; track i) {
        <line
          x1="0"
          [attr.x2]="W"
          [attr.y1]="(H / 3) * i"
          [attr.y2]="(H / 3) * i"
          class="stroke-line"
          stroke-width="1"
          vector-effect="non-scaling-stroke"
        ></line>
      }
      @if (type() === "bar") {
        @for (d of data(); track d.label; let i = $index) {
          <rect
            [attr.x]="x(i) - BAR / 2"
            [attr.y]="y(d.value)"
            [attr.width]="BAR"
            [attr.height]="H - y(d.value)"
            class="fill-primary"
          ></rect>
        }
      } @else {
        <polyline
          [attr.points]="data().map((d, i) => x(i) + ',' + y(d.value)).join(' ')"
          fill="none"
          class="stroke-link"
          stroke-width="2"
          stroke-linejoin="round"
          stroke-linecap="round"
          vector-effect="non-scaling-stroke"
        ></polyline>
      }
    </svg>
    <div aria-hidden="true" class="flex items-center gap-1.5 text-caption text-fg-muted">
      <span [class]="cn('size-2 rounded-sm', type() === 'bar' ? 'bg-primary' : 'bg-link')"></span>&ngsp;{{ series() }}
    </div>
    <table class="sr-only">
      <caption>
        {{
          title() + ", " + series()
        }}
      </caption>
      <tbody>
        @for (d of data(); track d.label) {
          <tr>
            <th scope="row">{{ d.label }}</th>
            <td>{{ format()(d.value) }}</td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class Chart {
  readonly type = input<"bar" | "line">("bar");
  readonly title = input.required<string>();
  /** The series name shown in the legend, such as "This year". */
  readonly series = input.required<string>();
  readonly data = input.required<ChartDatum[]>();
  /** Formats values for the data table read by screen readers. */
  readonly format = input<(value: number) => string>(String);
  protected readonly max = computed(() => Math.max(...this.data().map((d) => d.value), 1));
  protected readonly step = computed(() => W / Math.max(this.data().length, 1));
  protected y(value: number) {
    return H - (value / this.max()) * (H - 8);
  }
  protected x(i: number) {
    return this.step() * i + this.step() / 2;
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("flex w-full max-w-100 flex-col gap-3 rounded-lg border border-line bg-bg p-5", this.userClass()),
  );
  protected readonly W = W;
  protected readonly H = H;
  protected readonly GRID = GRID;
  protected readonly BAR = BAR;
  protected readonly cn = cn;
}
