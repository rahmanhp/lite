import {
  booleanAttribute,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  model,
  numberAttribute,
  output,
  signal,
  viewChild,
} from "@angular/core";
import { minusStrokeIcon, plusStrokeIcon } from "@liteds/icons-angular";
import { Attrs, InnerAttrs } from "@/lib/attrs";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { elementOf, watch } from "@/lib/reactive";
import { fieldBox, type FieldSize, fieldSizes, fieldText, useShown } from "./input-utils";

const LABELS = { decrease: "Decrease", increase: "Increase" };

const HOLD_DELAY = 400;

const HOLD_EVERY = 60;

const decimals = (n: number) => String(n).split(".")[1]?.length ?? 0;

@Component({
  selector: "[liteNumberInputStepButton]",
  imports: [Icon],
  host: {
    type: "button",
    "[attr.tabindex]": "tabindex() ?? -1",
    "[attr.aria-label]": "ariaLabel() ?? label()",
    "[attr.disabled]": "disabled() ? '' : null",
    "(pointerdown)": "onPointerdown($event)",
    "(click)": "onClick($event)",
    "[class]": "classes()",
  },
  template: `
    @if (by() < 0) {
      <svg [liteIcon]="minusStrokeIcon"></svg>
    } @else {
      <svg [liteIcon]="plusStrokeIcon"></svg>
    }
  `,
})
class StepButton {
  readonly by = input.required<1 | -1>();
  readonly label = input.required<string>();
  readonly size = input.required<FieldSize>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly hold = output<number>();
  readonly step = output<number>();
  protected onPointerdown(event: PointerEvent) {
    if (event.button === 0) this.hold.emit(this.by());
  }
  // A press without a pointer: screen readers and voice control.
  protected onClick(event: MouseEvent) {
    if (event.detail === 0) this.step.emit(this.by());
  }
  readonly tabindex = input<string>(undefined, { alias: "tabindex" });
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  protected readonly classes = computed(() =>
    cn(
      "flex h-full shrink-0 cursor-pointer touch-manipulation items-center justify-center text-fg-muted transition-colors select-none hover:bg-muted hover:text-fg active:bg-line disabled:pointer-events-none disabled:text-fg-subtle [&_svg]:size-4",
      this.size() === "sm" ? "w-8" : this.size() === "md" ? "w-9" : "w-11",
      this.by() < 0 ? "rounded-l-md border-r border-line" : "rounded-r-md border-l border-line",
    ),
  );
  protected readonly minusStrokeIcon = minusStrokeIcon;
  protected readonly plusStrokeIcon = plusStrokeIcon;
}

/**
 * A number with buttons to change it one step at a time. Hold a button to keep going; the arrow keys, Page Up, Page
 * Down, Home and End work too. The number is kept between `min` and `max` when the field loses focus.
 */
@Component({
  selector: "[liteNumberInput]",
  imports: [Attrs, StepButton],
  host: { "data-slot": "number-input", "[class]": "classes()" },
  template: `
    <button
      liteNumberInputStepButton
      [by]="-1"
      [label]="l().decrease"
      [size]="size()"
      [disabled]="disabled() || readonly() || (value() !== null && value()! <= min())"
      (hold)="hold($event)"
      (step)="add($event)"
    ></button>
    <input
      #fieldRef
      role="spinbutton"
      [attr.inputmode]="step() % 1 === 0 && min() >= 0 ? 'numeric' : 'decimal'"
      autocomplete="off"
      [value]="shown()"
      [attr.disabled]="disabled() ? '' : null"
      [attr.readonly]="readonly() ? '' : null"
      [attr.aria-valuenow]="value() ?? undefined"
      [attr.aria-valuemin]="Number.isFinite(min()) ? min() : undefined"
      [attr.aria-valuemax]="Number.isFinite(max()) ? max() : undefined"
      [attr.aria-valuetext]="suffix() && value() !== null ? value() + ' ' + suffix() : undefined"
      (input)="onInputInput($event)"
      (blur)="onInputBlur($event)"
      (keydown)="onInputKeydown($event)"
      [class]="cn(fieldText, 'px-2 text-center tabular-nums')"
      [liteAttrs]="this"
    />
    @if (suffix()) {
      <span aria-hidden="true" class="shrink-0 pr-3 text-fg-muted">{{ suffix() }}</span>
    }
    <button
      liteNumberInputStepButton
      [by]="1"
      [label]="l().increase"
      [size]="size()"
      [disabled]="disabled() || readonly() || (value() !== null && value()! >= max())"
      (hold)="hold($event)"
      (step)="add($event)"
    ></button>
  `,
})
export class NumberInput extends InnerAttrs {
  readonly disabled = input(false, { transform: booleanAttribute });
  override readonly readonly = input<boolean | "">();
  readonly value = model<number | null>(null);
  readonly min = input(-Infinity, { transform: numberAttribute });
  readonly max = input(Infinity, { transform: numberAttribute });
  /** How much a button or an arrow key adds. Page Up and Page Down add ten steps. */
  readonly step = input(1, { transform: numberAttribute });
  readonly size = input<FieldSize>("md");
  /** A unit after the number, such as "kg". */
  readonly suffix = input<string>();
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly draft = signal<string | null>(null);
  private readonly fieldRef = viewChild<unknown, ElementRef<HTMLInputElement>>("fieldRef", { read: ElementRef });
  protected readonly field = elementOf(this.fieldRef);
  protected readonly shown = () => this.draft() ?? String(this.value() ?? "");
  protected readonly settle = useShown(this.field, this.shown);
  private timer: ReturnType<typeof setTimeout> | undefined;
  private latest: number | null = null;
  protected readonly release = () => clearTimeout(this.timer);
  protected clamp(n: number) {
    return Math.min(this.max(), Math.max(this.min(), n));
  }
  protected commit(next: number | null) {
    this.latest = next;
    this.draft.set(null);
    if (next !== this.value()) this.value.set(next);
  }
  protected add(steps: number) {
    const now = this.latest;
    // From an empty field, the first step lands on the lowest number (or on 0).
    const next = now === null ? this.clamp(0) : this.clamp(now + steps * this.step());
    const places = Math.max(decimals(this.step()), decimals(now ?? 0));
    const rounded = Number(next.toFixed(places));
    this.latest = rounded;
    this.draft.set(null);
    this.value.set(rounded);
    return rounded;
  }
  protected hold(steps: number) {
    this.release();
    const again = (delay: number) => {
      this.timer = setTimeout(() => {
        const next = this.add(steps);
        if (next > this.min() && next < this.max()) again(HOLD_EVERY);
      }, delay);
    };
    this.add(steps);
    again(HOLD_DELAY);
    window.addEventListener("pointerup", this.release, { once: true });
    window.addEventListener("pointercancel", this.release, { once: true });
  }
  protected onInputInput(event: Event) {
    const text = (event.target as HTMLInputElement).value.replace(",", ".");
    this.settle();
    if (!/^-?\d*\.?\d*$/.test(text)) return;
    this.draft.set(text);
    const number = text === "" ? null : Number(text);
    if (number === null || (!Number.isNaN(number) && text !== "-" && text !== ".")) this.value.set(number);
  }
  protected onInputBlur(event: FocusEvent) {
    if (this.draft() !== null) this.commit(this.value() === null ? null : this.clamp(this.value()!));
  }
  protected onInputKeydown(event: KeyboardEvent) {
    if (event.defaultPrevented || this.disabled() || this.readonly()) return;
    if (event.key === "ArrowUp") this.add(1);
    else if (event.key === "ArrowDown") this.add(-1);
    else if (event.key === "PageUp") this.add(10);
    else if (event.key === "PageDown") this.add(-10);
    else if (event.key === "Home" && Number.isFinite(this.min())) this.commit(this.min());
    else if (event.key === "End" && Number.isFinite(this.max())) this.commit(this.max());
    else return;
    event.preventDefault();
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(fieldBox, fieldSizes[this.size()], this.userClass()));
  protected readonly Number = Number;
  protected readonly cn = cn;
  protected readonly fieldText = fieldText;
  constructor() {
    super();
    watch(this.value, (next) => (this.latest = next), true);
    inject(DestroyRef).onDestroy(this.release);
  }
}
