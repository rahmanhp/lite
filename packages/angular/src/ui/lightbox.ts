import { booleanAttribute, Component, computed, input, linkedSignal, model, signal } from "@angular/core";
import {
  cancelStrokeIcon,
  chevronLeftStrokeIcon,
  chevronRightStrokeIcon,
  magnifyingMinusStrokeIcon,
  magnifyingPlusStrokeIcon,
} from "@liteds/icons-angular";
import { Attrs, InnerAttrs } from "@/lib/attrs";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";
import { watch } from "@/lib/reactive";
import { Dialog, DialogClose, DialogName, DialogPanel } from "./dialog";
import { iconButtonVariants } from "./icon-button";
import { fill } from "./input-utils";

const LABELS = {
  viewer: "Pictures",
  counter: "{index} of {total}",
  previous: "Previous picture",
  next: "Next picture",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  close: "Close",
  show: "Show picture {index}: {alt}",
};

export type LightboxImage = {
  src: string;
  /** What the picture shows. */
  alt: string;
  caption?: string;
  /** A small version for the strip; `src` when left out. */
  thumbnail?: string;
};

/** How far a finger has to go, in pixels, to turn to the next picture. */
const SWIPE = 56;

const arrow = cn(
  iconButtonVariants({ variant: "secondary", size: "lg" }),
  "absolute top-1/2 z-10 -translate-y-1/2 rounded-full shadow-md max-sm:hidden",
);

/**
 * Pictures over the whole window. The arrow keys or a swipe turn to the next one, a double press zooms in, and Escape
 * goes back to the page.
 */
@Component({
  selector: "lite-lightbox",
  imports: [Attrs, Dialog, DialogClose, DialogName, DialogPanel, Icon, Portal],
  host: { style: "display: contents" },
  template: `
    @if (!!image()) {
      <ng-container liteDialog [open]="index() !== null" (openChange)="!$event ? close() : null">
        <div
          *litePortal
          liteDialogPanel
          data-slot="lightbox"
          [aria-describedby]="undefined"
          (keydown)="onKeyDown($event)"
          (openAutoFocus)="onDialogContentOpenAutoFocus()"
          (closeAutoFocus)="onDialogContentCloseAutoFocus($event)"
          class="fixed inset-0 z-50 flex flex-col bg-bg text-fg outline-none data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in"
          [liteAttrs]="this"
        >
          <div class="flex h-14 shrink-0 items-center gap-1 px-3 sm:px-4">
            <h2 liteDialogName class="sr-only">{{ l().viewer }}</h2>
            <p aria-live="polite" class="flex-1 text-small text-fg-muted tabular-nums">
              @if (many()) {
                {{ fill(l().counter, { index: at() + 1, total: images().length }) }}
              }
              <span class="sr-only">{{ image().alt }}</span>
            </p>
            <button
              type="button"
              [attr.aria-label]="zoom() ? l().zoomOut : l().zoomIn"
              (click)="toggleZoom()"
              [class]="iconButtonVariants({ variant: 'ghost' })"
            >
              @if (zoom()) {
                <svg [liteIcon]="magnifyingMinusStrokeIcon"></svg>
              } @else {
                <svg [liteIcon]="magnifyingPlusStrokeIcon"></svg>
              }
            </button>
            <button liteDialogClose [aria-label]="l().close" [class]="iconButtonVariants({ variant: 'ghost' })">
              <svg [liteIcon]="cancelStrokeIcon"></svg>
            </button>
          </div>
          <div class="relative min-h-0 flex-1 overflow-hidden">
            @if (many()) {
              <button type="button" [attr.aria-label]="l().previous" (click)="show(at() - 1)" [class]="cn(arrow, 'left-4')">
                <svg [liteIcon]="chevronLeftStrokeIcon"></svg>
              </button>
            }
            <div
              [class]="
                cn(
                  'flex size-full touch-none items-center justify-center p-4 select-none sm:px-20',
                  zoom() ? (dragging() ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'
                )
              "
              (pointerdown)="onPointerDown($event)"
              (pointermove)="onPointerMove($event)"
              (pointerup)="onPointerUp()"
              (pointercancel)="onPointerUp()"
              (dblclick)="toggleZoom()"
            >
              <!-- eslint-disable-next-line @next/next/no-img-element -- a plain image, so the component works outside Next.js too -->
              @for (key of [at()]; track "" + key) {
                <img
                  [attr.src]="image().src"
                  [attr.alt]="image().alt"
                  [attr.draggable]="false"
                  [style]="{ transform: 'translate(' + offset().x + 'px, ' + offset().y + 'px) scale(' + (zoom() ? 2 : 1) + ')' }"
                  [class]="
                    cn(
                      'max-h-full max-w-full animate-fade-in rounded-md object-contain',
                      !dragging() && 'transition-transform duration-(--duration-slow) ease-out'
                    )
                  "
                />
              }
            </div>
            @if (many()) {
              <button type="button" [attr.aria-label]="l().next" (click)="show(at() + 1)" [class]="cn(arrow, 'right-4')">
                <svg [liteIcon]="chevronRightStrokeIcon"></svg>
              </button>
            }
          </div>
          @if (image().caption) {
            <p class="shrink-0 px-4 py-3 text-center text-small text-fg-muted">{{ image().caption }}</p>
          }
          @if (many() && thumbnails()) {
            <div class="flex shrink-0 gap-2 overflow-x-auto p-4 pt-2 [justify-content:safe_center]">
              @for (one of images(); track one.src; let i = $index) {
                <button
                  type="button"
                  [attr.aria-label]="fill(l().show, { index: i + 1, alt: one.alt })"
                  [attr.aria-current]="i === at() ? 'true' : undefined"
                  (click)="show(i)"
                  [class]="
                    cn(
                      'size-14 shrink-0 cursor-pointer overflow-hidden rounded-md border-2 border-transparent opacity-60 transition-opacity hover:opacity-100',
                      i === at() && 'border-link opacity-100'
                    )
                  "
                >
                  <!-- eslint-disable-next-line @next/next/no-img-element -- see above -->
                  <img [attr.src]="one.thumbnail ?? one.src" alt="" class="size-full object-cover" />
                </button>
              }
            </div>
          }
        </div>
      </ng-container>
    }
  `,
})
export class Lightbox extends InnerAttrs {
  readonly images = input.required<readonly LightboxImage[]>();
  /** The picture that is open, or null when the viewer is closed. */
  readonly index = model.required<number | null>();
  /** The strip of small pictures at the bottom. */
  readonly thumbnails = input(true, { transform: booleanAttribute });
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly zoom = signal(false);
  // Where the zoomed picture sits, in pixels from the middle, and how far a swipe has gone.
  protected readonly offset = signal({ x: 0, y: 0 });
  protected readonly dragging = signal(false);
  private start = { x: 0, y: 0, from: { x: 0, y: 0 } };
  private opener: HTMLElement | null = null;
  // The last picture stays while the viewer fades out.
  protected readonly last = linkedSignal(() => this.index() ?? 0);
  protected readonly at = computed(() => Math.min(this.index() ?? this.last(), this.images().length - 1));
  protected readonly image = computed(() => this.images()[this.at()]);
  protected readonly many = computed(() => this.images().length > 1);
  protected reset() {
    this.zoom.set(false);
    this.offset.set({ x: 0, y: 0 });
  }
  protected show(next: number) {
    this.reset();
    this.index.set((next + this.images().length) % this.images().length);
  }
  protected toggleZoom() {
    this.offset.set({ x: 0, y: 0 });
    this.zoom.set(!this.zoom());
  }
  protected close() {
    this.reset();
    this.index.set(null);
  }
  protected onKeyDown(event: KeyboardEvent) {
    if (this.many() && event.key === "ArrowRight") this.show(this.at() + 1);
    else if (this.many() && event.key === "ArrowLeft") this.show(this.at() - 1);
    else if (event.key === "+" || event.key === "=") this.zoom.set(true);
    else if (event.key === "-") this.reset();
  }
  protected onPointerDown(event: PointerEvent) {
    if (event.button !== 0) return;
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    this.start = { x: event.clientX, y: event.clientY, from: this.offset() };
    this.dragging.set(true);
  }
  protected onPointerMove(event: PointerEvent) {
    if (!this.dragging()) return;
    const { x, y, from } = this.start;
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const limit = (value: number, size: number) => Math.max(-size / 2, Math.min(size / 2, value));
    if (this.zoom()) this.offset.set({ x: limit(from.x + event.clientX - x, box.width), y: limit(from.y + event.clientY - y, box.height) });
    else if (this.many()) this.offset.set({ x: event.clientX - x, y: 0 });
  }
  protected onPointerUp() {
    if (!this.dragging()) return;
    this.dragging.set(false);
    if (this.zoom()) return;
    if (this.offset().x > SWIPE) this.show(this.at() - 1);
    else if (this.offset().x < -SWIPE) this.show(this.at() + 1);
    else this.offset.set({ x: 0, y: 0 });
  }
  protected onDialogContentOpenAutoFocus() {
    this.opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  }
  protected onDialogContentCloseAutoFocus(event: Event) {
    event.preventDefault();
    this.opener?.focus();
  }
  protected readonly fill = fill;
  protected readonly iconButtonVariants = iconButtonVariants;
  protected readonly magnifyingMinusStrokeIcon = magnifyingMinusStrokeIcon;
  protected readonly magnifyingPlusStrokeIcon = magnifyingPlusStrokeIcon;
  protected readonly cancelStrokeIcon = cancelStrokeIcon;
  protected readonly cn = cn;
  protected readonly arrow = arrow;
  protected readonly chevronLeftStrokeIcon = chevronLeftStrokeIcon;
  protected readonly chevronRightStrokeIcon = chevronRightStrokeIcon;
  constructor() {
    super();
    watch(
      () => this.index(),
      (now) => {
        if (now !== null) this.last.set(now);
      },
    );
  }
}
