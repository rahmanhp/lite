import { booleanAttribute, Component, computed, input, output, signal } from "@angular/core";
import { cancelStrokeIcon, fileStrokeIcon, uploadStrokeIcon } from "@liteds/icons-angular";
import { Attrs, InnerAttrs } from "@/lib/attrs";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { uid } from "@/lib/reactive";
import { type Content, Render } from "@/lib/render";

/**
 * Figma `Web / File Upload`: a dashed-feel drop area (`line-strong` border, radius lg) that also opens the file
 * picker; Drag over turns `primary-subtle` with a `link` border. Uses a real file input, so it works by keyboard.
 */
@Component({
  selector: "[liteFileUpload]",
  imports: [Attrs, Icon, Render],
  host: { "data-slot": "file-upload", "[attr.accept]": "null", "[attr.multiple]": "null", "[class]": "classes()" },
  template: `
    <label
      [attr.for]="inputId()"
      [attr.data-dragging]="dragging() || undefined"
      (dragover)="onLabelDragover($event)"
      (dragleave)="dragging.set(false)"
      (drop)="onLabelDrop($event)"
      [class]="
        cn(
          'flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-line-strong bg-bg px-6 py-7 text-center transition-colors hover:bg-surface has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring data-[dragging]:border-link data-[dragging]:bg-primary-subtle',
          disabled() && 'pointer-events-none opacity-50'
        )
      "
    >
      <span aria-hidden="true" class="flex size-10 items-center justify-center rounded-full bg-muted text-fg">
        <svg [liteIcon]="uploadStrokeIcon" class="size-5"></svg>
      </span>
      <span class="text-small font-medium text-fg">
        <ng-container *liteRender="title(); let text">{{ text }}</ng-container>
      </span>
      @if (hint()) {
        <span class="text-caption text-fg-muted">
          <ng-container *liteRender="hint(); let text">{{ text }}</ng-container>
        </span>
      }
      <input
        [attr.id]="inputId()"
        type="file"
        [attr.disabled]="disabled() ? '' : null"
        class="sr-only"
        (change)="onInputChange($event)"
        [attr.accept]="accept()"
        [attr.multiple]="multiple() ? '' : null"
        [liteAttrs]="this"
      />
    </label>
    <ng-content />
  `,
})
export class FileUpload extends InnerAttrs {
  override readonly id = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Main line, such as "Drop files here or browse". */
  readonly title = input<Content>();
  /** Accepted types and size, such as "PNG, JPG or PDF, up to 10 MB". */
  readonly hint = input<Content>();
  /** The types to pick from, such as "image/*,.pdf". */
  readonly accept = input<string>();
  readonly multiple = input(false, { transform: booleanAttribute });
  readonly files = output<File[]>();
  protected readonly autoId = uid();
  protected readonly inputId = computed(() => this.id() ?? this.autoId);
  protected readonly dragging = signal(false);
  protected onLabelDragover(event: DragEvent) {
    event.preventDefault();
    if (!this.disabled()) this.dragging.set(true);
  }
  protected onLabelDrop(event: DragEvent) {
    event.preventDefault();
    this.dragging.set(false);
    if (!this.disabled()) this.files.emit(Array.from(event.dataTransfer?.files ?? []));
  }
  protected onInputChange(event: Event) {
    this.files.emit(Array.from((event.target as HTMLInputElement).files ?? []));
    (event.target as HTMLInputElement).value = "";
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex w-full flex-col gap-2", this.userClass()));
  protected readonly cn = cn;
  protected readonly uploadStrokeIcon = uploadStrokeIcon;
}

/** One file: icon, name and size, a 4px progress bar while uploading, and a remove button. */
@Component({
  selector: "[liteFileUploadItem]",
  imports: [Icon],
  host: { "[attr.name]": "null", "data-slot": "file-upload-item", "[class]": "classes()" },
  template: `
    @let progress = this.progress();
    <svg [liteIcon]="fileStrokeIcon" class="size-4.5 shrink-0 text-fg-muted"></svg>
    <div class="flex min-w-0 flex-1 flex-col gap-1.5">
      <p class="truncate text-caption font-medium text-fg">
        {{ name() }}
        @if (detail()) {
          <span class="font-regular text-fg-muted"> · {{ detail() }}</span>
        }
      </p>
      @if (progress !== undefined) {
        <div
          role="progressbar"
          [attr.aria-label]="name()"
          aria-valuemin="0"
          aria-valuemax="100"
          [attr.aria-valuenow]="Math.round(progress)"
          class="h-1 overflow-hidden rounded-full bg-muted"
        >
          <div class="h-full rounded-full bg-primary" [style]="{ width: progress + '%' }"></div>
        </div>
      }
    </div>
    @if (onRemove()) {
      <button
        type="button"
        [attr.aria-label]="removeLabel()"
        (click)="onRemove()?.()"
        class="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-fg-muted hover:bg-muted hover:text-fg"
      >
        <svg [liteIcon]="cancelStrokeIcon" class="size-4"></svg>
      </button>
    }
  `,
})
export class FileUploadItem {
  readonly name = input.required<string>();
  /** Size or status after the name, such as "2.4 MB". */
  readonly detail = input<string>();
  /** 0 to 100 while uploading; leave out when done. */
  readonly progress = input<number>();
  readonly onRemove = input<(() => void) | undefined>();
  readonly removeLabel = input<string>();
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex items-center gap-2.5 rounded-md border border-line px-3 py-2.5", this.userClass()));
  protected readonly fileStrokeIcon = fileStrokeIcon;
  protected readonly Math = Math;
  protected readonly cancelStrokeIcon = cancelStrokeIcon;
}
