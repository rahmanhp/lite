import { afterRenderEffect, Component, computed, ElementRef, forwardRef, inject, input, signal, viewChild } from "@angular/core";
import { cn } from "@/lib/cn";
import { elementOf, hostElement } from "@/lib/reactive";

type Axis = "horizontal" | "vertical";

/** The thumb of one direction. It is there while the content is longer than the box. */
@Component({
  selector: "[liteScrollBar]",
  host: {
    "data-slot": "scroll-area-scrollbar",
    "[attr.data-orientation]": "orientation()",
    style: "position:absolute",
    "[style.inset]": "orientation() === 'vertical' ? '0 0 0 auto' : 'auto 0 0 0'",
    "[style.display]": "size() < 1 ? null : 'none'",
    "(pointerdown)": "onPointerDown($event)",
    "(pointermove)": "onPointerMove($event)",
    "(pointerup)": "held = null",
    "(pointercancel)": "held = null",
    "[class]": "classes()",
  },
  template: `<div class="relative rounded-full bg-line-strong" [style]="thumb()"></div>`,
})
export class ScrollBar {
  private readonly area = inject(ScrollArea);
  readonly orientation = input<Axis>("vertical");
  private readonly element = hostElement();
  protected held: { at: number; from: number } | null = null;
  protected readonly size = computed(() => this.area.box()[this.orientation()].size);
  protected readonly thumb = computed(() => {
    const { size, at } = this.area.box()[this.orientation()];
    // A thumb under 18px is hard to grab.
    const length = `max(18px, ${size * 100}%)`;
    const start = `calc((100% - ${length}) * ${at})`;
    return this.orientation() === "vertical"
      ? { width: "100%", height: length, top: start }
      : { height: "100%", width: length, left: start };
  });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "flex touch-none p-px transition-colors select-none data-[orientation=horizontal]:h-2.5 data-[orientation=horizontal]:flex-col data-[orientation=vertical]:h-full data-[orientation=vertical]:w-2.5",
      this.userClass(),
    ),
  );

  protected onPointerDown(event: PointerEvent) {
    if (event.button !== 0) return;
    event.preventDefault();
    this.element.setPointerCapture(event.pointerId);
    const vertical = this.orientation() === "vertical";
    // A press beside the thumb goes there first.
    if (event.target === this.element) {
      const box = this.element.getBoundingClientRect();
      const share = vertical ? (event.clientY - box.top) / box.height : (event.clientX - box.left) / box.width;
      this.area.scrollTo(this.orientation(), (share - this.size() / 2) / (1 - this.size()));
    }
    this.held = { at: vertical ? event.clientY : event.clientX, from: this.area.box()[this.orientation()].at };
  }
  protected onPointerMove(event: PointerEvent) {
    if (!this.held) return;
    const vertical = this.orientation() === "vertical";
    const moved = (vertical ? event.clientY : event.clientX) - this.held.at;
    const room = (vertical ? this.element.clientHeight : this.element.clientWidth) * (1 - this.size());
    this.area.scrollTo(this.orientation(), this.held.from + moved / room);
  }
}

/**
 * Figma `Web / Scroll Area`: content that scrolls inside a fixed box, with a thin `line-strong` thumb. The viewport
 * takes keyboard focus so it can be scrolled without a mouse; name it with `aria-label` when it holds a list.
 */
@Component({
  selector: "[liteScrollArea]",
  imports: [forwardRef(() => ScrollBar)],
  host: {
    "[attr.aria-label]": "null",
    "data-slot": "scroll-area",
    style: "position:relative",
    "(pointerenter)": "over.set(true)",
    "(pointerleave)": "over.set(false)",
    "[class]": "classes()",
  },
  template: `
    <div
      #viewport
      tabindex="0"
      [attr.role]="ariaLabel() ? 'region' : null"
      [attr.aria-label]="ariaLabel()"
      (scroll)="measure()"
      class="size-full rounded-[inherit] focus-visible:-outline-offset-2"
      style="overflow: auto; scrollbar-width: none"
    >
      <div #inner role="presentation" style="min-width: 100%; display: table"><ng-content /></div>
    </div>
    @if (shown()) {
      <div liteScrollBar></div>
      <div liteScrollBar orientation="horizontal"></div>
    }
  `,
})
export class ScrollArea {
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  private readonly viewportRef = viewChild<unknown, ElementRef<HTMLElement>>("viewport", { read: ElementRef });
  private readonly viewport = elementOf(this.viewportRef);
  private readonly innerRef = viewChild<unknown, ElementRef<HTMLElement>>("inner", { read: ElementRef });
  private readonly inner = elementOf(this.innerRef);
  /** For each direction: the part in view, and how far it is scrolled, both from 0 to 1. */
  readonly box = signal({ vertical: { size: 1, at: 0 }, horizontal: { size: 1, at: 0 } });
  /** The thumbs show while the pointer is over the box. */
  protected readonly over = signal(false);
  protected readonly shown = this.over.asReadonly();
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("relative overflow-hidden", this.userClass()));

  constructor() {
    afterRenderEffect((onCleanup) => {
      const [viewport, inner] = [this.viewport(), this.inner()];
      if (!viewport || !inner || typeof ResizeObserver === "undefined") return;
      const observer = new ResizeObserver(() => this.measure());
      observer.observe(viewport);
      observer.observe(inner);
      onCleanup(() => observer.disconnect());
    });
  }
  protected measure() {
    const viewport = this.viewport();
    if (!viewport) return;
    const part = (seen: number, all: number, at: number) => ({ size: all > seen ? seen / all : 1, at: all > seen ? at / (all - seen) : 0 });
    this.box.set({
      vertical: part(viewport.clientHeight, viewport.scrollHeight, viewport.scrollTop),
      horizontal: part(viewport.clientWidth, viewport.scrollWidth, Math.abs(viewport.scrollLeft)),
    });
  }
  scrollTo(axis: Axis, share: number) {
    const viewport = this.viewport();
    if (!viewport) return;
    if (axis === "vertical") viewport.scrollTop = share * (viewport.scrollHeight - viewport.clientHeight);
    else viewport.scrollLeft = share * (viewport.scrollWidth - viewport.clientWidth);
  }
}
