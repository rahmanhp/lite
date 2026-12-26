import { Component, computed, input } from "@angular/core";
import { cn } from "@/lib/cn";
import { percent, seriesTone, STATUS_TONES, type StatusTone } from "./chart-utils";

/** Sparkline: a word-sized trend without axes, for a table row, a stat card or a sentence. */
@Component({
  selector: "[liteSparkline]",
  host: {
    "data-slot": "sparkline",
    "[attr.role]": "ownRole() ?? (ariaLabel() ? 'img' : undefined)",
    "[attr.aria-label]": "ariaLabel()",
    "[attr.aria-hidden]": "ariaLabel() ? undefined : true",
    "[class]": "classes()",
  },
  template: `
    @if (type() === "bar") {
      <span class="absolute inset-0 flex items-end gap-0.5">
        @for (value of data(); track $index; let i = $index) {
          <span
            [class]="cn('min-w-0 flex-1 rounded-t-sm bg-current', i < data().length - 1 && 'opacity-40')"
            [style]="{ height: Math.max(4, percent(value, low(), high())) + '%' }"
          ></span>
        }
      </span>
    } @else {
      <span class="absolute inset-1">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" class="absolute inset-0 size-full overflow-visible">
          @if (type() === "area") {
            <polygon [attr.points]="line() + ' 100,100 0,100'" class="fill-current opacity-10"></polygon>
          }
          <polyline
            [attr.points]="line()"
            class="fill-none stroke-current"
            [attr.stroke-width]="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            vector-effect="non-scaling-stroke"
          ></polyline>
        </svg>
        @if (data().length > 0) {
          <span
            class="absolute size-1.5 -translate-1/2 rounded-full bg-current"
            [style]="{ left: x(data().length - 1) + '%', top: y(data()[data().length - 1]) + '%' }"
          ></span>
        }
      </span>
    }
  `,
})
export class Sparkline {
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly data = input.required<number[]>();
  readonly type = input<"line" | "area" | "bar">("line");
  /** `success` or `danger` only when the trend itself is good or bad. */
  readonly tone = input<"primary" | "muted" | StatusTone>("primary");
  protected readonly low = computed(() => (this.type() === "line" ? Math.min(...this.data()) : Math.min(0, ...this.data())));
  protected readonly high = computed(() => Math.max(...this.data()));
  protected y(value: number) {
    return this.high() === this.low() ? 50 : 100 - percent(value, this.low(), this.high());
  }
  protected x(i: number) {
    return this.data().length > 1 ? (i / (this.data().length - 1)) * 100 : 50;
  }
  protected readonly line = computed(() =>
    this.data()
      .map((value, i) => `${this.x(i)},${this.y(value)}`)
      .join(" "),
  );
  protected readonly color = computed(() => {
    const tone = this.tone();
    return tone === "primary" ? seriesTone(0) : tone === "muted" ? "text-fg-subtle" : STATUS_TONES[tone];
  });
  readonly ownRole = input<string>(undefined, { alias: "role" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("relative inline-block h-6 w-20 align-middle", this.color(), this.userClass()));
  protected readonly cn = cn;
  protected readonly Math = Math;
  protected readonly percent = percent;
}
