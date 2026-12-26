import { afterNextRender, booleanAttribute, Component, computed, ElementRef, input, model, signal, viewChild } from "@angular/core";
import { arrowClockwiseStrokeIcon, checkStrokeIcon, downloadSimpleStrokeIcon, warningCircleStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { Button } from "./button";
import { IconButton } from "./icon-button";

const LABELS = {
  images: "Images",
  waiting: "Waiting",
  creating: (progress?: number) => (progress === undefined ? "Creating" : `Creating ${Math.round(progress)}%`),
  ready: (count: number) => (count === 1 ? "The image is ready" : `${count} images are ready`),
  error: "This image could not be made",
  retry: "Try again",
  download: (name: string) => `Download ${name}`,
  select: (name: string) => `Choose ${name}`,
};

export type GeneratedImage = {
  id: string;
  status?: "waiting" | "creating" | "done" | "error";
  /** 0 to 100 while it is made. */
  progress?: number;
  /** The image. While it is made, a rough version shows up blurred and gets sharper with `progress`. */
  src?: string;
  /** What is on it, in words. */
  alt: string;
};

@Component({
  selector: "lite-image-generation-picture",
  host: { style: "display: contents" },
  template: `
    @if (image().src) {
      <img
        #picture
        [attr.src]="image().src"
        [attr.alt]="waiting() ? '' : image().alt"
        (load)="loaded.set(image().src)"
        [style]="{ filter: 'blur(' + (left() * 1.5).toFixed(2) + 'rem)', transform: 'scale(' + (1 + left() * 0.15).toFixed(3) + ')' }"
        [class]="
          cn(
            'absolute inset-0 size-full object-cover transition-[filter,transform,opacity] duration-(--duration-slowest)',
            loaded() !== image().src && 'opacity-0'
          )
        "
      />
    }
  `,
})
class Picture {
  readonly image = input.required<GeneratedImage>();
  readonly waiting = input(false, { transform: booleanAttribute });
  protected readonly loaded = signal<string | undefined>(undefined);
  private readonly picture = viewChild<ElementRef<HTMLImageElement>>("picture");
  protected readonly left = computed(() => (this.waiting() ? 1 - (this.image().progress ?? 0) / 100 : 0));
  protected readonly cn = cn;
  constructor() {
    // An image from the cache is complete before the page listens.
    afterNextRender(() => {
      const picture = this.picture()?.nativeElement;
      if (picture?.complete && picture.naturalWidth > 0) this.loaded.set(this.image().src);
    });
  }
}

/**
 * Images while they are made and after. The room for each one is there from the start, so nothing jumps; a field of
 * dots moves while it waits, then the picture comes up from a blur. One image, or two to four to choose from.
 */
@Component({
  selector: "[liteImageGeneration]",
  imports: [Button, Icon, IconButton, Picture],
  host: {
    "data-slot": "image-generation",
    "[attr.aria-label]": "ariaLabel() ?? (prompt() ?? l().images)",
    "[attr.aria-busy]": "busy() || undefined",
    "[class]": "classes()",
  },
  template: `
    <ul role="list" [class]="cn('grid gap-2', images().length > 1 && 'grid-cols-2')">
      @for (image of images(); track image.id) {
        <li
          [attr.data-status]="image.status ?? 'done'"
          [style]="{ aspectRatio: ratio() }"
          [class]="
            cn(
              'group relative overflow-hidden rounded-lg bg-muted transition-shadow',
              value() === image.id && 'ring-2 ring-ring ring-offset-2 ring-offset-bg'
            )
          "
        >
          @if ((image.status ?? "done") === "waiting" || (image.status ?? "done") === "creating") {
            <span aria-hidden="true" class="absolute inset-0 animate-dots bg-dots"></span>
          }
          @if ((image.status ?? "done") !== "error") {
            <lite-image-generation-picture
              [image]="image"
              [waiting]="(image.status ?? 'done') === 'waiting' || (image.status ?? 'done') === 'creating'"
            ></lite-image-generation-picture>
          }
          @if ((image.status ?? "done") === "waiting" || (image.status ?? "done") === "creating") {
            <span class="absolute bottom-2 left-2 rounded-full bg-bg px-2 py-0.5 text-caption font-medium text-fg tabular-nums shadow-sm">{{
              (image.status ?? "done") === "waiting" ? l().waiting : l().creating(image.progress)
            }}</span>
          }
          @if ((image.status ?? "done") === "error") {
            <span class="absolute inset-0 flex flex-col items-center justify-center gap-3 p-3 text-center">
              <span class="flex flex-col items-center gap-1.5 text-caption text-danger">
                <svg [liteIcon]="warningCircleStrokeIcon" class="size-5"></svg>{{ l().error }}</span
              >
              @if (onRetry()) {
                <button liteButton size="sm" variant="secondary" (click)="onRetry()?.(image)">
                  <svg [liteIcon]="arrowClockwiseStrokeIcon"></svg>{{ l().retry }}
                </button>
              }
            </span>
          }
          @if ((image.status ?? "done") === "done" && selectable()) {
            <button
              type="button"
              [attr.aria-pressed]="value() === image.id"
              [attr.aria-label]="l().select(image.alt)"
              (click)="value.set(image.id)"
              class="absolute inset-0 cursor-pointer rounded-lg focus-visible:-outline-offset-2"
            >
              @if (value() === image.id) {
                <span
                  class="absolute top-2 left-2 flex size-6 animate-spring-in items-center justify-center rounded-full bg-primary text-primary-fg"
                >
                  <svg [liteIcon]="checkStrokeIcon" class="size-3.5"></svg>
                </span>
              }
            </button>
          }
          @if ((image.status ?? "done") === "done" && onDownload()) {
            <button
              liteIconButton
              size="sm"
              variant="secondary"
              [aria-label]="l().download(image.alt)"
              (click)="onDownload()?.(image)"
              class="absolute top-2 right-2 border-transparent opacity-0 shadow-sm transition-opacity group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
            >
              <svg [liteIcon]="downloadSimpleStrokeIcon"></svg>
            </button>
          }
        </li>
      }
    </ul>
    @if (prompt()) {
      <figcaption class="text-caption text-fg-muted">{{ prompt() }}</figcaption>
    }
    <span role="status" class="sr-only">{{ busy() ? l().creating() : done() > 0 ? l().ready(done()) : "" }}</span>
  `,
})
export class ImageGeneration {
  readonly images = input.required<GeneratedImage[]>();
  /** What people asked for, shown under the images. */
  readonly prompt = input<string>();
  /** Width by height. */
  readonly ratio = input<"1/1" | "4/3" | "3/4" | "16/9" | "9/16">("1/1");
  /** People can choose one of the images, which changes `value`. */
  readonly selectable = input(false, { transform: booleanAttribute });
  /** Id of the chosen image. */
  readonly value = model<string>();
  /** Shows Download on every finished image. */
  readonly onDownload = input<((image: GeneratedImage) => void) | undefined>();
  /** Shows Try again on an image that failed. */
  readonly onRetry = input<((image: GeneratedImage) => void) | undefined>();
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly done = computed(() => this.images().filter((image) => (image.status ?? "done") === "done").length);
  protected readonly busy = computed(() => this.images().some((image) => image.status === "waiting" || image.status === "creating"));
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex w-full flex-col gap-3 text-left", this.userClass()));
  protected readonly cn = cn;
  protected readonly warningCircleStrokeIcon = warningCircleStrokeIcon;
  protected readonly arrowClockwiseStrokeIcon = arrowClockwiseStrokeIcon;
  protected readonly checkStrokeIcon = checkStrokeIcon;
  protected readonly downloadSimpleStrokeIcon = downloadSimpleStrokeIcon;
}
