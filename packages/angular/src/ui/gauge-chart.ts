import { Component, computed, input, numberAttribute } from "@angular/core";
import { cn } from "@/lib/cn";
import { type Content, Render } from "@/lib/render";
import { type ChartFormat, formatter, percent, round, seriesTone, STATUS_TONES, type StatusTone } from "./chart-utils";

export type GaugeZone = {
  /** The zone ends at this value and starts where the one before it ends. */
  to: number;
  tone: StatusTone;
  /** What the zone means, such as "Good". */
  label: string;
};

const R = 44;

const HALF = Math.PI * R;

const arc = `M ${50 - R} 50 A ${R} ${R} 0 0 1 ${50 + R} 50`;

/** Gauge Chart: one value between its lowest and highest, with zones that say if it is good. */
@Component({
  selector: "[liteGaugeChart]",
  imports: [Render],
  host: { "[attr.title]": "null", "data-slot": "gauge-chart", "[class]": "classes()" },
  template: `
    @let zone = this.zone();
    <figcaption class="flex flex-col gap-0.5">
      <span class="text-small font-semibold text-fg">{{ title() }}</span>
      @if (description()) {
        <span class="text-caption text-fg-muted">
          <ng-container *liteRender="description(); let text">{{ text }}</ng-container>
        </span>
      }
    </figcaption>
    <div
      role="meter"
      [attr.aria-label]="title()"
      [attr.aria-valuenow]="value()"
      [attr.aria-valuemin]="min()"
      [attr.aria-valuemax]="max()"
      [attr.aria-valuetext]="[write()(value()), zone?.label].filter(Boolean).join(', ')"
      class="mx-auto flex w-full max-w-55 flex-col gap-1"
    >
      <div aria-hidden="true" class="relative">
        <svg viewBox="0 0 100 54" [class]="cn('w-full', zone ? STATUS_TONES[zone.tone] : seriesTone(0))">
          <path [attr.d]="arc" class="fill-none stroke-muted" stroke-width="8" stroke-linecap="round"></path>
          @if (length() > 0) {
            <path
              [attr.d]="arc"
              class="fill-none stroke-current"
              stroke-width="8"
              stroke-linecap="round"
              [attr.stroke-dasharray]="length() + ' ' + HALF * 2"
            ></path>
          }
          @for (z of zones().slice(0, -1); track z.to) {
            <line
              [attr.x1]="at(z.to, R - 4)[0]"
              [attr.y1]="at(z.to, R - 4)[1]"
              [attr.x2]="at(z.to, R + 4)[0]"
              [attr.y2]="at(z.to, R + 4)[1]"
              class="stroke-bg"
              [attr.stroke-width]="1.25"
            ></line>
          }
        </svg>
        <span class="absolute inset-x-0 bottom-0 flex flex-col items-center">
          <span class="text-h2 text-fg">{{ write()(value()) }}</span>
        </span>
      </div>
      <div aria-hidden="true" class="flex items-center justify-between text-caption text-fg-muted tabular-nums">
        <span>{{ write()(min()) }}</span>
        @if (zone) {
          <span class="flex items-center gap-1.5 font-medium text-fg">
            <span [class]="cn('size-2 rounded-full bg-current', STATUS_TONES[zone.tone])"></span>&ngsp;{{ zone.label }}</span
          >
        }
        <span>{{ write()(max()) }}</span>
      </div>
    </div>
  `,
})
export class GaugeChart {
  /** Says what the chart measures, such as "Visitors". */
  readonly title = input.required<string>();
  /** How numbers are written: `Intl.NumberFormat` options or a function. */
  readonly format = input<ChartFormat>();
  readonly locale = input<string>();
  /** One line under the title, such as the period. */
  readonly description = input<Content>();
  readonly value = input.required<number>();
  readonly min = input(0, { transform: numberAttribute });
  readonly max = input(100, { transform: numberAttribute });
  /** Zones from low to high. The arc takes the color of the zone the value is in, and its label is written below. */
  readonly zones = input<GaugeZone[]>([]);
  protected readonly write = computed(() => formatter(this.format(), this.locale()));
  protected place(n: number) {
    return Math.min(100, Math.max(0, percent(n, this.min(), this.max())));
  }
  protected readonly zone = computed(() => this.zones().find((z) => this.value() <= z.to) ?? this.zones().at(-1));
  protected readonly length = computed(() => (this.place(this.value()) / 100) * HALF);
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("flex w-full max-w-100 min-w-0 flex-col gap-4 rounded-lg border border-line bg-bg p-5 text-left", this.userClass()),
  );
  protected readonly Boolean = Boolean;
  /** A point on the line of a zone's end. */
  protected at(value: number, radius: number) {
    const turn = (this.place(value) / 100) * Math.PI;
    return [round(50 - radius * Math.cos(turn)), round(50 - radius * Math.sin(turn))];
  }
  protected readonly cn = cn;
  protected readonly STATUS_TONES = STATUS_TONES;
  protected readonly seriesTone = seriesTone;
  protected readonly arc = arc;
  protected readonly HALF = HALF;
  protected readonly Math = Math;
  protected readonly R = R;
}
