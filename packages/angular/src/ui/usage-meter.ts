import { Component, computed, input, numberAttribute } from "@angular/core";
import { cn } from "@/lib/cn";
import { uid } from "@/lib/reactive";
import { type Content, Render } from "@/lib/render";

const LABELS = {
  of: "{used} of {limit}",
  left: "{left} left",
  full: "Limit reached",
  over: "{over} over the limit",
};

/** One part of the bar. */
export type UsagePart = { label: string; value: number };

const PARTS = ["bg-primary", "bg-info", "bg-success", "bg-warning", "bg-fg-muted"];

/**
 * How much of a plan is used up: storage, seats or messages. The color changes near the limit, and the words say the same,
 * so nobody has to read the color.
 */
@Component({
  selector: "[liteUsageMeter]",
  imports: [Render],
  host: { "data-slot": "usage-meter", "[attr.data-state]": "state()", "[class]": "classes()" },
  template: `
    <div class="flex flex-wrap items-baseline justify-between gap-x-3">
      <span [attr.id]="id" class="text-small font-medium text-fg">{{ label() }}</span>
      <span class="text-caption text-fg-muted tabular-nums">{{ amount() }}</span>
    </div>
    <div
      role="meter"
      [attr.aria-labelledby]="id"
      aria-valuemin="0"
      [attr.aria-valuemax]="limit()"
      [attr.aria-valuenow]="Math.min(used(), limit())"
      [attr.aria-valuetext]="amount() + ', ' + rest()"
      class="flex h-2 gap-0.5 overflow-hidden rounded-full bg-muted"
    >
      @if (parts()) {
        @for (part of parts(); track part.label; let i = $index) {
          <span
            [style]="{ width: (part.value / whole()) * 100 + '%' }"
            [class]="cn('h-full animate-grow-x transition-[width] duration-(--duration-slower)', PARTS[i % PARTS.length])"
          ></span>
        }
      } @else {
        <span
          [style]="{ width: Math.min(1, share()) * 100 + '%' }"
          [class]="
            cn(
              'h-full animate-grow-x rounded-full transition-[width,background-color] duration-(--duration-slower)',
              { fine: 'bg-primary', near: 'bg-warning', full: 'bg-danger' }[state()]
            )
          "
        ></span>
      }
    </div>
    @if (parts()) {
      <ul class="flex flex-wrap gap-x-4 gap-y-1">
        @for (part of parts(); track part.label; let i = $index) {
          <li class="flex items-center gap-1.5 text-caption text-fg-muted">
            <span aria-hidden="true" [class]="cn('size-2 rounded-full', PARTS[i % PARTS.length])"></span>{{ part.label
            }}<span class="text-fg tabular-nums">{{ format()(part.value) }}</span>
          </li>
        }
      </ul>
    }
    <div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-caption">
      <span
        [class]="cn('tabular-nums', { fine: 'text-fg-muted', near: 'font-medium text-warning', full: 'font-medium text-danger' }[state()])"
        >{{ rest() }}
        @if (note()) {
          <span class="font-regular text-fg-muted">
            · <ng-container *liteRender="note(); let text">{{ text }}</ng-container>
          </span>
        }
      </span>
      <ng-container *liteRender="action(); let text">{{ text }}</ng-container>
    </div>
  `,
})
export class UsageMeter {
  /** What is counted, such as "Storage". */
  readonly label = input.required<string>();
  readonly used = input.required<number>();
  readonly limit = input.required<number>();
  /** Writes a number the way people read it: `(n) => `${n} GB``. */
  readonly format = input<(value: number) => string>((value) => value.toLocaleString("en-US"));
  /** What the use is made of. The bar shows the parts, with a legend under it. */
  readonly parts = input<readonly UsagePart[]>();
  /** From here on, a share of the limit from 0 to 1, the bar turns to the warning color. */
  readonly warnAt = input(0.8, { transform: numberAttribute });
  /** A line at the bottom, such as when the count starts again. */
  readonly note = input<Content>();
  /** A small button or link next to the note, such as "Upgrade". */
  readonly action = input<Content>();
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly id = uid();
  protected readonly share = computed(() => (this.limit() > 0 ? this.used() / this.limit() : 1));
  protected readonly state = computed(() => (this.share() >= 1 ? "full" : this.share() >= this.warnAt() ? "near" : "fine"));
  protected readonly rest = computed(() =>
    this.used() > this.limit()
      ? this.l().over.replace("{over}", this.format()(this.used() - this.limit()))
      : this.used() === this.limit()
        ? this.l().full
        : this.l().left.replace("{left}", this.format()(this.limit() - this.used())),
  );
  protected readonly amount = computed(() =>
    this.l().of.replace("{used}", this.format()(this.used())).replace("{limit}", this.format()(this.limit())),
  );
  // Over the limit, the parts still fit in the bar.
  protected readonly whole = computed(() => Math.max(this.limit(), this.used(), 1));
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex w-full flex-col gap-2 text-left", this.userClass()));
  protected readonly Math = Math;
  protected readonly cn = cn;
  protected readonly PARTS = PARTS;
}
