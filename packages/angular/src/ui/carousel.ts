import { NgTemplateOutlet } from "@angular/common";
import {
  afterRenderEffect,
  booleanAttribute,
  Component,
  computed,
  ElementRef,
  input,
  output,
  linkedSignal,
  signal,
  viewChild,
  contentChildren,
} from "@angular/core";
import { chevronLeftStrokeIcon, chevronRightStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { elementOf, range } from "@/lib/reactive";
import { Item } from "@/lib/render";
import { IconButton } from "./icon-button";
import { fill } from "./input-utils";

const LABELS = { previous: "Previous slide", next: "Next slide", slide: "{index} of {total}", go: "Go to slide {index}" };

const WIDTHS = {
  1: "basis-full",
  2: "basis-[88%] @min-[36rem]:basis-[calc((100%-1rem)/2)]",
  3: "basis-[88%] @min-[36rem]:basis-[calc((100%-1rem)/2)] @min-[52rem]:basis-[calc((100%-2rem)/3)]",
};

const step = (box: HTMLElement) => {
  const [first, second] = box.children as unknown as HTMLElement[];
  return second ? second.offsetLeft - first.offsetLeft : box.clientWidth;
};

/**
 * Slides in a row that people swipe, scroll or step through. It is a real scroll area, so a finger, a wheel and the arrow
 * keys all work, and it never moves by itself. Mark
 * each slide with `*liteItem`.
 */
@Component({
  selector: "[liteCarousel]",
  imports: [Icon, IconButton, NgTemplateOutlet],
  host: { "data-slot": "carousel", "aria-roledescription": "carousel", "[attr.aria-label]": "ariaLabel()", "[class]": "classes()" },
  template: `
    <div
      #trackRef
      role="group"
      [attr.aria-label]="ariaLabel()"
      tabindex="0"
      (scroll)="onDivScroll($event)"
      class="flex snap-x snap-mandatory [scrollbar-width:none] gap-4 overflow-x-auto overscroll-x-contain rounded-lg"
    >
      @for (slide of slides(); track $index; let i = $index) {
        <div
          role="group"
          aria-roledescription="slide"
          [attr.aria-label]="fill(l().slide, { index: i + 1, total: slides().length })"
          [class]="cn('min-w-0 shrink-0 grow-0 snap-start', WIDTHS[perView()])"
        >
          <ng-container [ngTemplateOutlet]="slide.template" />
        </div>
      }
    </div>
    @if (stops() > 1) {
      <div class="flex items-center justify-between gap-3">
        <div class="flex min-w-0 flex-wrap items-center">
          @if (dots()) {
            @for (_ of range(stops()); track $index; let i = $index) {
              <button
                type="button"
                [attr.aria-label]="fill(l().go, { index: i + 1 })"
                [attr.aria-current]="i === current() || undefined"
                (click)="go(i)"
                class="group/dot flex h-6 min-w-6 cursor-pointer items-center justify-center rounded-full"
              >
                <span
                  [class]="
                    cn(
                      'h-2 rounded-full transition-[width,background-color] duration-(--duration-slow)',
                      i === current() ? 'w-5 bg-primary' : 'w-2 bg-line-strong group-hover/dot:bg-fg-muted'
                    )
                  "
                ></span>
              </button>
            }
          }
        </div>
        <div class="flex shrink-0 gap-2">
          <button
            liteIconButton
            size="sm"
            variant="secondary"
            [aria-label]="l().previous"
            [aria-disabled]="current() === 0"
            (click)="current() > 0 ? go(current() - 1) : null"
          >
            <svg [liteIcon]="chevronLeftStrokeIcon"></svg>
          </button>
          <button
            liteIconButton
            size="sm"
            variant="secondary"
            [aria-label]="l().next"
            [aria-disabled]="current() === stops() - 1"
            (click)="current() < stops() - 1 ? go(current() + 1) : null"
          >
            <svg [liteIcon]="chevronRightStrokeIcon"></svg>
          </button>
        </div>
      </div>
    }
  `,
})
export class Carousel {
  /** What the slides are, such as "Photos of the room". */
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  /** Slides next to each other where there is room. Narrow places always show one, with a bit of the next. */
  readonly perView = input<1 | 2 | 3>(1);
  /** Dots under the slides. */
  readonly dots = input(true, { transform: booleanAttribute });
  readonly labels = input<Partial<typeof LABELS>>();
  readonly slideChange = output<number>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  private readonly trackRef = viewChild<unknown, ElementRef<HTMLDivElement>>("trackRef", { read: ElementRef });
  protected readonly track = elementOf(this.trackRef);
  protected readonly slides = contentChildren(Item);
  protected readonly at = signal(0);
  // The places the track can stop at: fewer than the slides when several fit next to each other.
  protected readonly range = range;
  protected readonly stops = linkedSignal(() => this.slides().length);
  private shown = 0;
  protected go(index: number) {
    const box = this.track();
    box?.scrollTo({ left: index * step(box), behavior: "smooth" });
  }
  protected readonly current = computed(() => Math.min(this.at(), this.stops() - 1));
  protected onDivScroll(event: Event) {
    const box = event.currentTarget as HTMLDivElement;
    const end = box.scrollLeft + box.clientWidth >= box.scrollWidth - 2;
    const index = end ? this.stops() - 1 : Math.min(this.stops() - 1, Math.round(box.scrollLeft / step(box)));
    if (index === this.shown) return;
    this.shown = index;
    this.at.set(index);
    this.slideChange.emit(index);
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("@container flex w-full flex-col gap-3", this.userClass()));
  protected readonly fill = fill;
  protected readonly cn = cn;
  protected readonly WIDTHS = WIDTHS;
  protected readonly chevronLeftStrokeIcon = chevronLeftStrokeIcon;
  protected readonly chevronRightStrokeIcon = chevronRightStrokeIcon;
  constructor() {
    afterRenderEffect((onCleanup) => {
      const box = this.track();
      if (!box || this.slides().length === 0) return;
      const measure = () => {
        if (box.clientWidth === 0) return;
        this.stops.set(Math.max(1, Math.round((box.scrollWidth - box.clientWidth) / step(box)) + 1));
      };
      const observer = new ResizeObserver(measure);
      observer.observe(box);
      measure();
      onCleanup(() => observer.disconnect());
    });
  }
}
