import {
  afterNextRender,
  Component,
  DestroyRef,
  Directive,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  numberAttribute,
  output,
  forwardRef,
  signal,
} from "@angular/core";
import { cn } from "@/lib/cn";
import { formControl } from "@/lib/form";
import { hostElement } from "@/lib/reactive";

/** The behavior of a slider, without its looks: one number for each thumb. */
@Directive({
  selector: "[liteSliderRoot]",
  host: {
    "[attr.name]": "null",
    "[attr.data-orientation]": "'horizontal'",
    "[attr.aria-disabled]": "isDisabled() || null",
    "[attr.data-disabled]": "isDisabled() ? '' : null",
    "(pointerdown)": "onDown($event)",
    "(pointermove)": "onMove($event)",
    "(pointerup)": "onUp($event)",
  },
})
export class SliderRoot {
  readonly value = model<number[]>([0]);
  readonly min = input(0, { transform: numberAttribute });
  readonly max = input(100, { transform: numberAttribute });
  readonly step = input(1, { transform: numberAttribute });
  /** Steps that have to stay between two thumbs. */
  readonly minStepsBetweenThumbs = input(0, { transform: numberAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly name = input<string>();
  /** When the thumb is let go. */
  readonly valueCommit = output<number[]>();
  readonly isDisabled = formControl(this.value, this.disabled);
  private readonly element = hostElement();
  private held: number | null = null;

  percent(value: number) {
    return ((Math.min(this.max(), Math.max(this.min(), value)) - this.min()) / (this.max() - this.min() || 1)) * 100;
  }
  /** Moves a thumb, and returns where it is afterwards: thumbs that pass each other change places. */
  move(index: number, to: number): number {
    const step = this.step();
    const decimals = (String(step).split(".")[1] ?? "").length;
    const snapped = Number((Math.round((to - this.min()) / step) * step + this.min()).toFixed(decimals));
    const next = Math.min(this.max(), Math.max(this.min(), snapped));
    const values = this.value().map((value, i) => (i === index ? next : value));
    values.sort((a, b) => a - b);
    const gap = this.minStepsBetweenThumbs() * step;
    if (values.some((value, i) => i > 0 && value - values[i - 1] < gap)) return index;
    if (values.some((value, i) => value !== this.value()[i])) this.value.set(values);
    return values.indexOf(next);
  }
  focusThumb(index: number) {
    this.element.querySelectorAll<HTMLElement>("[role=slider]")[index]?.focus();
  }
  private at(event: PointerEvent) {
    const { left, width } = this.element.getBoundingClientRect();
    const part = Math.min(1, Math.max(0, (event.clientX - left) / (width || 1)));
    const rtl = getComputedStyle(this.element).direction === "rtl";
    return this.min() + (rtl ? 1 - part : part) * (this.max() - this.min());
  }
  protected onDown(event: PointerEvent) {
    if (this.isDisabled() || event.button !== 0) return;
    event.preventDefault();
    this.element.setPointerCapture(event.pointerId);
    // A press on a thumb takes it as it is; only a press on the track moves one there.
    const thumb = (event.target as Element).closest("[role=slider]");
    if (thumb) {
      this.held = Array.from(this.element.querySelectorAll("[role=slider]")).indexOf(thumb);
      return this.focusThumb(this.held);
    }
    const to = this.at(event);
    const distances = this.value().map((value) => Math.abs(value - to));
    const nearest = distances.indexOf(Math.min(...distances));
    this.held = this.move(nearest, to);
    this.focusThumb(this.held);
  }
  protected onMove(event: PointerEvent) {
    if (this.held === null) return;
    this.held = this.move(this.held, this.at(event));
    this.focusThumb(this.held);
  }
  protected onUp(event: PointerEvent) {
    if (this.held === null) return;
    this.element.releasePointerCapture(event.pointerId);
    this.held = null;
    this.valueCommit.emit(this.value());
  }
}

/** The filled part of the track. */
@Directive({ selector: "[liteSliderRange]", host: { "[style.left.%]": "from()", "[style.right.%]": "100 - to()" } })
export class SliderRange {
  private readonly root = inject(SliderRoot);
  private readonly places = computed(() => this.root.value().map((value) => this.root.percent(value)));
  protected readonly from = computed(() => (this.places().length > 1 ? Math.min(...this.places()) : 0));
  protected readonly to = computed(() => Math.max(...this.places()));
}

/** A thumb. It sits in a `<span>` of its own that places it: `<span [liteSliderPlace]="0"><span liteSliderThumb>`. */
@Directive({
  selector: "[liteSliderPlace]",
  host: { style: "transform: var(--radix-slider-thumb-transform); position: absolute", "[style.left]": "left()" },
})
export class SliderPlace {
  readonly index = input.required<number>({ alias: "liteSliderPlace" });
  readonly root = inject(SliderRoot);
  readonly percent = computed(() => this.root.percent(this.root.value()[this.index()] ?? 0));
  // Half a thumb: at both ends the thumb stays inside the track.
  private readonly half = signal(0);
  protected readonly left = computed(() => `calc(${this.percent()}% + ${this.half() * (1 - this.percent() / 50)}px)`);

  constructor() {
    const element = hostElement();
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const observer = new ResizeObserver(() => this.half.set(element.offsetWidth / 2));
      observer.observe(element);
      destroy.onDestroy(() => observer.disconnect());
    });
  }
}

@Directive({
  selector: "[liteSliderThumb]",
  host: {
    role: "slider",
    "aria-orientation": "horizontal",
    "[attr.tabindex]": "root.isDisabled() ? null : 0",
    "[attr.aria-valuemin]": "root.min()",
    "[attr.aria-valuemax]": "root.max()",
    "[attr.aria-valuenow]": "root.value()[place.index()]",
    "[attr.data-disabled]": "root.isDisabled() ? '' : null",
    "(keydown)": "onKey($event)",
  },
})
export class SliderThumb {
  protected readonly place = inject(SliderPlace);
  protected readonly root = this.place.root;
  private readonly element = hostElement();

  protected onKey(event: KeyboardEvent) {
    const { root } = this;
    if (root.isDisabled()) return;
    const value = root.value()[this.place.index()];
    const rtl = getComputedStyle(this.element).direction === "rtl" ? -1 : 1;
    const step = root.step() * (event.shiftKey ? 10 : 1);
    const next = {
      ArrowRight: value + step * rtl,
      ArrowLeft: value - step * rtl,
      ArrowUp: value + step,
      ArrowDown: value - step,
      PageUp: value + root.step() * 10,
      PageDown: value - root.step() * 10,
      Home: root.min(),
      End: root.max(),
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    root.focusThumb(root.move(this.place.index(), next));
    root.valueCommit.emit(root.value());
  }
}

/** Figma `Web / Slider`: 4px `muted` track, `primary` range, 16px thumbs with a 2px `link` ring; Single or Range. */
@Component({
  selector: "[liteSlider]",
  imports: [SliderRange, SliderPlace, SliderThumb],
  providers: [{ provide: SliderRoot, useExisting: forwardRef(() => Slider) }],
  host: { "data-slot": "slider", "[class]": "classes()", style: "--radix-slider-thumb-transform: translateX(-50%)" },
  template: `
    <span data-orientation="horizontal" class="relative h-1 grow overflow-hidden rounded-full bg-muted">
      <span liteSliderRange class="absolute h-full rounded-full bg-primary"></span>
    </span>
    @for (thumb of value(); track $index) {
      <span [liteSliderPlace]="$index">
        <span
          liteSliderThumb
          [attr.aria-label]="thumbLabels()[$index]"
          class="block size-4 cursor-grab rounded-full border-2 border-link bg-bg transition-shadow focus-visible:ring-6 focus-visible:ring-ring/25 focus-visible:outline-none active:cursor-grabbing"
        ></span>
        @if (name(); as name) {
          <input type="hidden" aria-hidden="true" [name]="value().length > 1 ? name + '[]' : name" [value]="thumb" />
        }
      </span>
    }
  `,
})
export class Slider extends SliderRoot {
  /** Accessible names of the thumbs, in order (one for Single, two for Range). */
  readonly thumbLabels = input.required<string[]>();
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "relative flex h-5 w-full touch-none items-center select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      this.userClass(),
    ),
  );
}
