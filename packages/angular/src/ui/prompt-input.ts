import {
  afterRenderEffect,
  booleanAttribute,
  Component,
  computed,
  ElementRef,
  input,
  model,
  output,
  signal,
  viewChild,
} from "@angular/core";
import { arrowUpStrokeIcon, microphoneStrokeIcon, plusStrokeIcon, stopSolidIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { elementOf, uid, watchDrawn } from "@/lib/reactive";
import { type Content, Render } from "@/lib/render";
import { Attachment, type AttachmentStatus } from "./attachment";
import { IconButton } from "./icon-button";

const LABELS = {
  field: "Message",
  placeholder: "Ask anything",
  add: "Add files",
  voice: "Voice",
  send: "Send",
  stop: "Stop",
};

export type PromptFile = {
  id: string;
  name: string;
  size?: number;
  /** Image to show as the thumbnail. */
  src?: string;
  /** Send stays off until every file is `ready`. */
  status?: AttachmentStatus;
  /** 0 to 100 while uploading. */
  progress?: number;
  /** The picked file, for the upload. */
  file?: File;
};

/** Eight lines of Body/Small (20px); then the text scrolls. */
const MAX_HEIGHT = 160;

let count = 0;

const nextCount = () => (count += 1);

/**
 * Figma `Web / Prompt Input`: the field where people write to the assistant. Radius xl, `line-strong` border, a 2px
 * `ring` around the whole field on focus. Enter sends, Shift+Enter starts a new line, Escape stops a reply.
 */
@Component({
  selector: "[litePromptInput]",
  imports: [Attachment, Icon, IconButton, Render],
  host: {
    "data-slot": "prompt-input",
    "[attr.data-dragging]": "dragging() || undefined",
    "(submit)": "onFormSubmit($event)",
    "(dragover)": "onFormDragover($event)",
    "(dragleave)": "onFormDragleave($event)",
    "(drop)": "onFormDrop($event)",
    "[class]": "classes()",
  },
  template: `
    @let onFileRetry = this.onFileRetry();
    <!-- A press on the empty space around the text goes to the field, as in a real text box. -->
    <div
      (mousedown)="onDivMousedown($event)"
      [class]="
        cn(
          'flex cursor-text flex-col gap-2.5 rounded-xl border border-line-strong bg-bg p-3 transition-colors has-[textarea:focus-visible]:border-ring has-[textarea:focus-visible]:ring-1 has-[textarea:focus-visible]:ring-ring',
          dragging() && 'border-link bg-primary-subtle',
          disabled() && 'cursor-not-allowed opacity-50'
        )
      "
    >
      @if (files().length > 0) {
        <div #listRef class="flex cursor-default flex-wrap gap-2">
          @for (file of files(); track file.id; let i = $index) {
            <div
              liteAttachment
              [name]="file.name"
              [size]="file.size"
              [src]="file.src"
              [status]="file.status ?? 'ready'"
              [progress]="file.progress"
              [onRetry]="onFileRetry ? () => onFileRetry(file) : undefined"
              [onRemove]="attachable() ? () => run(i, file) : undefined"
            ></div>
          }
        </div>
      }
      <textarea
        #fieldRef
        rows="1"
        [value]="value()"
        [attr.disabled]="disabled() ? '' : null"
        [attr.aria-label]="l().field"
        [attr.aria-describedby]="message() ? id + '-message' : undefined"
        [attr.placeholder]="l().placeholder"
        (input)="value.set($any($event.target).value)"
        (keydown)="onTextareaKeydown($event)"
        (paste)="onTextareaPaste($event)"
        class="block w-full resize-none bg-transparent px-1 text-small text-fg transition-[height] duration-(--duration-spring-snappy) ease-spring-snappy outline-none placeholder:text-fg-subtle"
      ></textarea>
      <div class="flex cursor-default items-center gap-1">
        @if (attachable()) {
          <button
            liteIconButton
            size="sm"
            [aria-label]="l().add"
            [attr.disabled]="disabled() ? '' : null"
            class="text-fg-muted"
            (click)="picker()?.click()"
          >
            <svg [liteIcon]="plusStrokeIcon"></svg>
          </button>
          <input #pickerRef type="file" multiple hidden [attr.accept]="accept()" (change)="onInputChange($event)" />
        }
        <div class="flex min-w-0 flex-1 items-center gap-1">
          <ng-container *liteRender="toolbar(); let text">{{ text }}</ng-container>
        </div>
        @if (onVoice()) {
          <button
            liteIconButton
            size="sm"
            [aria-label]="l().voice"
            [attr.disabled]="disabled() ? '' : null"
            class="text-fg-muted"
            (click)="onVoice()?.()"
          >
            <svg [liteIcon]="microphoneStrokeIcon"></svg>
          </button>
        }
        <!-- One button, so it keeps the focus. -->
        <button
          liteIconButton
          size="sm"
          [variant]="writing() ? undefined : 'primary'"
          [type]="writing() ? 'button' : 'submit'"
          [aria-label]="writing() ? l().stop : l().send"
          [attr.disabled]="!writing() && !canSend() ? '' : null"
          (click)="onActionClick($event)"
          [class]="
            writing()
              ? 'rounded-full bg-inverse text-bg hover:bg-inverse/90'
              : 'rounded-full disabled:bg-muted disabled:text-fg-subtle disabled:opacity-100'
          "
        >
          <svg [liteIcon]="writing() ? stopSolidIcon : arrowUpStrokeIcon"></svg>
        </button>
      </div>
    </div>
    <p [attr.id]="id + '-message'" role="status" class="px-1 text-caption text-fg-muted empty:hidden">
      <ng-container *liteRender="message(); let text">{{ text }}</ng-container>
    </p>
  `,
})
export class PromptInput {
  /** The text. Clear it yourself once the message is really sent. */
  readonly value = model.required<string>();
  /** People can add files, which changes `files`. */
  readonly attachable = input(false, { transform: booleanAttribute });
  readonly files = model<PromptFile[]>([]);
  /** Called by Try again on a file that failed. */
  readonly onFileRetry = input<((file: PromptFile) => void) | undefined>();
  /** File types for the picker, such as "image/*,.pdf". */
  readonly accept = input<string>();
  /** `writing` turns Send into Stop. People can already type the next message. */
  readonly status = input<"ready" | "writing">("ready");
  /** Shows Voice when set. */
  readonly onVoice = input<(() => void) | undefined>();
  /** More controls after Add, such as Model Picker or Context Meter. */
  readonly toolbar = input<Content>();
  /** One line under the field, such as why the message cannot be sent. */
  readonly message = input<Content>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly labels = input<Partial<typeof LABELS>>();
  readonly send = output<void>();
  readonly stop = output<void>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly id = uid();
  private readonly fieldRef = viewChild<unknown, ElementRef<HTMLTextAreaElement>>("fieldRef", { read: ElementRef });
  protected readonly field = elementOf(this.fieldRef);
  private readonly pickerRef = viewChild<unknown, ElementRef<HTMLInputElement>>("pickerRef", { read: ElementRef });
  protected readonly picker = elementOf(this.pickerRef);
  private readonly listRef = viewChild<unknown, ElementRef<HTMLDivElement>>("listRef", { read: ElementRef });
  protected readonly list = elementOf(this.listRef);
  private removed: number | null = null;
  protected readonly dragging = signal(false);
  protected readonly writing = computed(() => this.status() === "writing");
  protected readonly canSend = computed(
    () =>
      !this.disabled() &&
      !this.writing() &&
      (this.value().trim() !== "" || this.files().length > 0) &&
      this.files().every((file) => (file.status ?? "ready") === "ready"),
  );
  protected add(picked: FileList | null) {
    if (!picked?.length || this.disabled()) return;
    const added = Array.from(picked, (file) => {
      return { id: `${this.id}${nextCount()}`, name: file.name, size: file.size, file };
    });
    this.files.set([...this.files(), ...added]);
    this.field()?.focus();
  }
  protected sendNow() {
    if (!this.canSend()) return;
    this.send.emit();
    this.field()?.focus();
  }
  protected stopNow() {
    this.stop.emit();
    this.field()?.focus();
  }
  protected onActionClick(event: MouseEvent) {
    if (!this.writing()) return;
    // By the time the click ends this is the Send button, which would submit.
    event.preventDefault();
    this.stopNow();
  }
  protected dropsFiles(transfer: DataTransfer | null) {
    return Boolean(this.attachable()) && transfer !== null && transfer.types.includes("Files");
  }
  protected onFormSubmit(event: SubmitEvent) {
    event.preventDefault();
    this.sendNow();
  }
  protected onFormDragover(event: DragEvent) {
    if (!this.dropsFiles(event.dataTransfer)) return;
    event.preventDefault();
    this.dragging.set(!this.disabled());
  }
  protected onFormDragleave(event: DragEvent) {
    if (!(event.currentTarget as HTMLFormElement).contains(event.relatedTarget as Node | null)) this.dragging.set(false);
  }
  protected onFormDrop(event: DragEvent) {
    this.dragging.set(false);
    if (!this.dropsFiles(event.dataTransfer)) return;
    event.preventDefault();
    this.add(event.dataTransfer?.files ?? null);
  }
  protected onDivMousedown(event: MouseEvent) {
    if (event.target !== (event.currentTarget as HTMLDivElement)) return;
    event.preventDefault();
    this.field()?.focus();
  }
  protected onTextareaKeydown(event: KeyboardEvent) {
    // While an input method is composing (Japanese, Chinese…), Enter picks a word: it must not send.
    if (event.isComposing) return;
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      this.sendNow();
    } else if (event.key === "Escape" && this.writing()) {
      event.preventDefault();
      this.stopNow();
    }
  }
  protected onTextareaPaste(event: ClipboardEvent) {
    if (!this.attachable() || !event.clipboardData?.files.length) return;
    event.preventDefault();
    this.add(event.clipboardData.files);
  }
  protected onInputChange(event: Event) {
    this.add((event.target as HTMLInputElement).files);
    (event.target as HTMLInputElement).value = "";
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex w-full flex-col gap-2", this.userClass()));
  protected run(i: any, file: any) {
    this.removed = i;
    this.files.set(this.files().filter((other) => other.id !== file.id));
  }
  protected readonly cn = cn;
  protected readonly plusStrokeIcon = plusStrokeIcon;
  protected readonly microphoneStrokeIcon = microphoneStrokeIcon;
  protected readonly stopSolidIcon = stopSolidIcon;
  protected readonly arrowUpStrokeIcon = arrowUpStrokeIcon;
  constructor() {
    // The field grows with the text: from the height it has now to the height it needs.
    afterRenderEffect(() => {
      const el = this.field();
      // Read the text, so that this runs after every change of it.
      void this.value();
      if (!el) return;
      const from = el.offsetHeight;
      el.style.height = "auto";
      const to = Math.min(el.scrollHeight, MAX_HEIGHT);
      if (!to) return;
      el.style.overflowY = el.scrollHeight > MAX_HEIGHT ? "auto" : "hidden";
      el.style.height = `${from}px`;
      void el.offsetHeight;
      el.style.height = `${to}px`;
    });
    // After Remove, the focus goes to the next file, or to the field when none is left.
    watchDrawn(
      () => this.files().length,
      () => {
        if (this.removed === null) return;
        const buttons = this.list()?.querySelectorAll<HTMLElement>("[data-slot=attachment-remove]");
        const next = buttons?.length ? buttons[Math.min(this.removed, buttons.length - 1)] : this.field();
        this.removed = null;
        next?.focus();
      },
    );
  }
}
