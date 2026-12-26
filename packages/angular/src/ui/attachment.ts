import { Component, computed, input, signal } from "@angular/core";
import {
  arrowClockwiseStrokeIcon,
  cancelStrokeIcon,
  fileTextStrokeIcon,
  imageStrokeIcon,
  warningCircleStrokeIcon,
} from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { watch } from "@/lib/reactive";
import { Spinner } from "./spinner";

export type AttachmentStatus = "ready" | "uploading" | "error";

const LABELS = {
  image: "Image",
  uploading: (progress?: number) => (progress === undefined ? "Uploading" : `Uploading ${Math.round(progress)}%`),
  uploaded: (name: string) => `${name} uploaded`,
  error: "Upload failed",
  remove: (name: string) => `Remove ${name}`,
  retry: (name: string) => `Try ${name} again`,
};

const IMAGES = /\.(png|jpe?g|gif|webp|avif|svg|heic|bmp)$/i;

/** 1200000 as "1.2 MB", 840000 as "840 KB". */
function formatSize(bytes: number) {
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let unit = 0;
  while (value >= 1000 && unit < units.length - 1) {
    value /= 1000;
    unit += 1;
  }
  return `${value >= 10 || unit < 2 ? Math.round(value) : Number(value.toFixed(1))} ${units[unit]}`;
}

const button =
  "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-fg-muted transition-colors hover:bg-muted hover:text-fg [&_svg]:size-3.5";

/**
 * Figma `Web / Attachment`: a file or an image that goes with a message. 240px, radius lg, a 40px preview, then the
 * name and one line with the type and size or the state of the upload.
 */
@Component({
  selector: "[liteAttachment]",
  imports: [Icon, Spinner],
  host: {
    "[attr.name]": "null",
    "[attr.src]": "null",
    "data-slot": "attachment",
    "[attr.data-status]": "status()",
    role: "group",
    "[attr.aria-label]": "ariaLabel() ?? [name(), details()].filter(Boolean).join(', ')",
    "[class]": "classes()",
  },
  template: `
    <span
      aria-hidden="true"
      [class]="
        cn(
          'flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md [&_svg]:size-5',
          failed()
            ? 'bg-danger-subtle text-danger'
            : image() && status() === 'ready'
              ? 'bg-primary-subtle text-link'
              : 'bg-muted text-fg-muted'
        )
      "
    >
      @if (status() === "uploading") {
        <svg liteSpinner [size]="20" class="[&_circle]:stroke-line-strong"></svg>
      } @else if (failed()) {
        <svg [liteIcon]="warningCircleStrokeIcon"></svg>
      } @else if (src()) {
        <img [attr.src]="src()" alt="" class="size-full object-cover" />
      } @else if (image()) {
        <svg [liteIcon]="imageStrokeIcon"></svg>
      } @else {
        <svg [liteIcon]="fileTextStrokeIcon"></svg>
      }
    </span>
    <span class="flex min-w-0 flex-1 flex-col gap-0.5">
      <span [attr.title]="name()" class="flex text-small font-medium text-fg">
        <span class="truncate">{{ name().slice(0, cut()) }}</span>
        <span class="shrink-0">{{ name().slice(cut()) }}</span>
      </span>
      @if (details()) {
        <span [class]="cn('truncate text-caption', failed() ? 'text-danger' : 'text-fg-muted')">{{ details() }}</span>
      }
    </span>
    @if (failed() && onRetry()) {
      <button type="button" [attr.aria-label]="l().retry(name())" (click)="onRetry()?.()" [class]="button">
        <svg [liteIcon]="arrowClockwiseStrokeIcon"></svg>
      </button>
    }
    @if (onRemove()) {
      <button type="button" data-slot="attachment-remove" [attr.aria-label]="l().remove(name())" (click)="onRemove()?.()" [class]="button">
        <svg [liteIcon]="cancelStrokeIcon"></svg>
      </button>
    }
    <span role="status" class="sr-only">{{ news() }}</span>
  `,
})
export class Attachment {
  /** File name. A long one is cut in the middle, so the extension stays visible. */
  readonly name = input.required<string>();
  /** The kind of file in words, such as "PDF". Taken from the extension when left out. */
  readonly type = input<string>();
  /** Size in bytes, shown as KB or MB. */
  readonly size = input<number>();
  /** Image to show as the thumbnail. */
  readonly src = input<string>();
  readonly status = input<AttachmentStatus>("ready");
  /** 0 to 100 while uploading. */
  readonly progress = input<number>();
  /** Shows Remove when set. Leave it out once the message is sent. */
  readonly onRemove = input<(() => void) | undefined>();
  /** Shows Try again after an error. */
  readonly onRetry = input<(() => void) | undefined>();
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly image = computed(() => Boolean(this.src()) || IMAGES.test(this.name()));
  protected readonly dot = computed(() => this.name().lastIndexOf("."));
  // The part that always stays visible: the extension and the two characters before it.
  protected readonly cut = computed(() => (this.dot() > 0 ? Math.max(0, this.dot() - 2) : this.name().length));
  protected readonly kind = computed(
    () =>
      this.type() ??
      (this.image()
        ? this.l().image
        : this.dot() > 0
          ? this.name()
              .slice(this.dot() + 1)
              .toUpperCase()
          : undefined),
  );
  protected readonly failed = computed(() => this.status() === "error");
  protected readonly details = computed(() => {
    const size = this.size();
    return this.failed()
      ? this.l().error
      : this.status() === "uploading"
        ? this.l().uploading(this.progress())
        : [this.kind(), size === undefined ? undefined : formatSize(size)].filter(Boolean).join(" · ");
  });
  // Only an upload that was seen here is announced when it ends, not every file of an old message.
  protected readonly uploaded = signal(false);
  protected readonly news = computed(() =>
    this.failed()
      ? `${this.name()}, ${this.l().error}`
      : this.status() === "ready" && this.uploaded()
        ? this.l().uploaded(this.name())
        : "",
  );
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "flex w-60 max-w-full animate-spring-in items-center gap-2.5 rounded-lg border bg-bg p-2",
      this.failed() ? "border-danger" : "border-line",
      this.userClass(),
    ),
  );
  protected readonly Boolean = Boolean;
  protected readonly cn = cn;
  protected readonly warningCircleStrokeIcon = warningCircleStrokeIcon;
  protected readonly imageStrokeIcon = imageStrokeIcon;
  protected readonly fileTextStrokeIcon = fileTextStrokeIcon;
  protected readonly button = button;
  protected readonly arrowClockwiseStrokeIcon = arrowClockwiseStrokeIcon;
  protected readonly cancelStrokeIcon = cancelStrokeIcon;
  constructor() {
    watch(
      () => this.status(),
      (now) => {
        if (now === "uploading") this.uploaded.set(true);
      },
      true,
    );
  }
}
