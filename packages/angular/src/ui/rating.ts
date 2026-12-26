import { booleanAttribute, Component, computed, input, model, numberAttribute, signal } from "@angular/core";
import { heartSolidIcon, starSolidIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { uid } from "@/lib/reactive";
import { fill } from "./input-utils";

const LABELS = { rating: "Rating", item: "{value} of {max}", value: "{value} out of {max}" };

const SIZES = { sm: "size-4", md: "size-5", lg: "size-7" } as const;

const ICONS = { star: starSolidIcon, heart: heartSolidIcon };

/** A score from 1 to 5. To give one it is a group of radio buttons; `readOnly` shows an average as a picture. */
@Component({
  selector: "[liteRating]",
  host: {
    "data-slot": "rating",
    "[attr.role]": "readOnly() ? 'img' : 'radiogroup'",
    "[attr.aria-label]": "label()",
    "[attr.aria-labelledby]": "readOnly() ? undefined : ariaLabelledby()",
    "[attr.aria-disabled]": "(!readOnly() && disabled()) || undefined",
    "[attr.name]": "null",
    "(pointerleave)": "hover.set(0)",
    "[class]": "classes()",
  },
  imports: [Icon],
  template: `
    @if (readOnly()) {
      @for (n of items(); track n) {
        <span [class]="cn('relative block', SIZES[size()])">
          <svg [liteIcon]="Icon()" class="size-full text-line-strong"></svg>
          <span
            class="absolute inset-y-0 left-0 overflow-hidden"
            [style]="{ width: Math.min(1, Math.max(0, value() - n + 1)) * 100 + '%' }"
          >
            <svg [liteIcon]="Icon()" [class]="cn(SIZES[size()], 'max-w-none', tone())"></svg>
          </span>
        </span>
      }
    } @else {
      @for (n of items(); track n) {
        <label
          (pointerenter)="onLabelPointerenter($event, n)"
          [class]="
            cn(
              'flex rounded-sm p-0.5 transition-transform active:scale-90 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-ring',
              disabled() ? 'cursor-not-allowed' : 'cursor-pointer',
              size() === 'sm' && 'p-1'
            )
          "
        >
          <!-- A press on the rating that is already given takes it back. -->
          <input
            type="radio"
            [attr.name]="name() ?? id + '-rating'"
            [value]="n"
            [checked]="value() === n"
            [attr.disabled]="disabled() ? '' : null"
            [attr.aria-label]="fill(l().item, { value: n, max: max() })"
            (change)="value.set(n)"
            (click)="onInputClick($event, n)"
            class="sr-only"
          />
          <!-- A new key plays the little spring again when the rating is given. -->
          @for (key of [value() === n ? "on" : "off"]; track "" + key) {
            <svg
              [liteIcon]="Icon()"
              [class]="
                cn(SIZES[size()], 'transition-colors', n <= shown() ? tone() : 'text-line-strong', value() === n && 'animate-spring-in')
              "
            ></svg>
          }
        </label>
      }
    }
  `,
})
export class Rating {
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly ariaLabelledby = input<string>(undefined, { alias: "aria-labelledby" });
  /** 0 means no rating yet. With `readOnly`, parts of a star show too, such as 4.3. */
  readonly value = model(0);
  readonly max = input(5, { transform: numberAttribute });
  readonly size = input<keyof typeof SIZES>("md");
  readonly icon = input<keyof typeof ICONS>("star");
  /** Shows a score instead of asking for one. */
  readonly readOnly = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Name of the form field. */
  readonly name = input<string>();
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly id = uid();
  protected readonly hover = signal(0);
  protected readonly Icon = computed(() => ICONS[this.icon()]);
  protected readonly tone = computed(() => (this.icon() === "star" ? "text-(--liteds-amber-400)" : "text-danger"));
  protected readonly items = computed(() => Array.from({ length: this.max() }, (_, i) => i + 1));
  protected readonly text = computed(() => fill(this.l().value, { value: this.value(), max: this.max() }));
  protected readonly shown = computed(() => this.hover() || this.value());
  readonly userClass = input("", { alias: "class" });
  protected readonly label = computed(() => {
    if (this.readOnly()) return this.ariaLabel() ? `${this.ariaLabel()}, ${this.text()}` : this.text();
    return this.ariaLabelledby() ? undefined : (this.ariaLabel() ?? this.l().rating);
  });
  protected readonly classes = computed(() =>
    this.readOnly() ? cn("inline-flex gap-0.5", this.userClass()) : cn("inline-flex", this.disabled() && "opacity-50", this.userClass()),
  );
  protected onLabelPointerenter(event: any, n: any) {
    if (event.pointerType === "mouse" && !this.disabled()) this.hover.set(n);
  }
  protected onInputClick(event: any, n: any) {
    if (this.value() === n && event.detail > 0) {
      this.value.set(0);
      this.hover.set(0);
    }
  }
  protected readonly cn = cn;
  protected readonly SIZES = SIZES;
  protected readonly Math = Math;
  protected readonly fill = fill;
}
