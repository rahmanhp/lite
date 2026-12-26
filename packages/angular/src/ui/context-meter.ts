import { Component, computed, input } from "@angular/core";
import { cn } from "@/lib/cn";

const LABELS = {
  context: "Context",
  amount: (used: string, total: string) => `${used} of ${total}`,
  value: (percent: number) => `${percent} percent used`,
  /** Announced once when 80% is reached, and once when it is full. */
  high: "The context is almost full",
  full: "The context is full",
};

const FILL = { low: "bg-primary", high: "bg-warning", full: "bg-danger" };

const STROKE = { low: "stroke-primary", high: "stroke-warning", full: "stroke-danger" };

/** 64000 as "64k", 1500000 as "1.5M". */
function formatTokens(value: number) {
  if (value >= 1_000_000) return `${Number((value / 1_000_000).toFixed(1))}M`;
  return value >= 1000 ? `${Math.round(value / 1000)}k` : String(value);
}

/**
 * Figma `Web / Context Meter`: how much of the memory of a conversation is used. A 16px ring with a percent, or a 4px
 * bar with the amount. `primary` below 80%, `warning` from 80%, `danger` when it is full.
 */
@Component({
  selector: "[liteContextMeter]",
  host: { "data-slot": "context-meter", "[attr.data-level]": "level()", "[class]": "classes()" },
  template: `
    @if (variant() === "ring") {
      <div
        role="meter"
        [attr.aria-label]="l().context"
        aria-valuemin="0"
        aria-valuemax="100"
        [attr.aria-valuenow]="percent()"
        [attr.aria-valuetext]="l().value(percent())"
        class="flex h-5 items-center gap-1.5"
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke-width="2.2" class="size-4 shrink-0 -rotate-90">
          <circle cx="8" cy="8" r="6.9" class="stroke-line"></circle>
          <circle
            cx="8"
            cy="8"
            r="6.9"
            pathLength="100"
            stroke-dasharray="100"
            [attr.stroke-dashoffset]="100 - percent()"
            [class]="cn('transition-[stroke-dashoffset,stroke] duration-(--duration-slower)', STROKE[level()])"
          ></circle>
        </svg>
        <span class="tabular-nums">{{ percent() }}%</span>
      </div>
    } @else {
      <div
        role="meter"
        [attr.aria-label]="l().context"
        aria-valuemin="0"
        aria-valuemax="100"
        [attr.aria-valuenow]="percent()"
        [attr.aria-valuetext]="l().value(percent())"
        class="flex flex-col gap-1.5"
      >
        <span class="flex justify-between gap-3">
          <span class="text-fg">{{ l().context }}</span>
          <span class="tabular-nums">{{ l().amount(formatTokens(used()), formatTokens(total())) }}</span>
        </span>
        <span class="h-1 overflow-hidden rounded-full bg-line">
          <span
            [class]="cn('block h-full rounded-full transition-[width,background-color] duration-(--duration-slower)', FILL[level()])"
            [style]="{ width: percent() + '%' }"
          ></span>
        </span>
      </div>
    }
    <span role="status" class="sr-only">{{ level() === "low" ? "" : level() === "high" ? l().high : l().full }}</span>
  `,
})
export class ContextMeter {
  /** Tokens in use. */
  readonly used = input.required<number>();
  /** The most the model can hold. */
  readonly total = input.required<number>();
  readonly variant = input<"ring" | "bar">("ring");
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly percent = computed(() =>
    this.total() > 0 ? Math.min(100, Math.max(0, Math.round((this.used() / this.total()) * 100))) : 0,
  );
  protected readonly level = computed(() => (this.percent() >= 100 ? "full" : this.percent() >= 80 ? "high" : "low"));
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("text-caption text-fg-muted", this.variant() === "ring" ? "inline-flex w-fit" : "w-full max-w-55", this.userClass()),
  );
  protected readonly cn = cn;
  protected readonly STROKE = STROKE;
  protected readonly formatTokens = formatTokens;
  protected readonly FILL = FILL;
}
