import { afterRenderEffect, booleanAttribute, Component, computed, input, linkedSignal, output, signal } from "@angular/core";
import { checkStrokeIcon, copyStrokeIcon, eyeSlashStrokeIcon, eyeStrokeIcon } from "@liteds/icons-angular";
import { Attrs, InnerAttrs } from "@/lib/attrs";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { fieldAction, fieldBox, type FieldSize, fieldSizes, fieldText } from "./input-utils";

const LABELS = { copy: "Copy", copied: "Copied", show: "Show", hide: "Hide" };

/** Text people take somewhere else: a link, a key or a code, in a field they can't change, with a Copy button. */
@Component({
  selector: "[liteCopyField]",
  imports: [Attrs, Icon],
  host: { "data-slot": "copy-field", "[class]": "classes()" },
  template: `
    <!-- Copying the selection of a hidden key gives the key, not the dots. -->
    <input
      type="text"
      readonly
      [value]="shown() ? value() : '•'.repeat(Math.min(value().length, 24))"
      (focus)="onInputFocus($event)"
      (copy)="onInputCopy($event)"
      [class]="cn(fieldText, 'truncate pr-2 pl-3 font-mono')"
      [liteAttrs]="this"
    />
    @if (secret()) {
      <button
        type="button"
        [attr.aria-label]="shown() ? l().hide : l().show"
        (click)="shown.set(!shown())"
        [class]="cn(fieldAction, 'mr-1.5')"
      >
        @if (shown()) {
          <svg [liteIcon]="eyeSlashStrokeIcon"></svg>
        } @else {
          <svg [liteIcon]="eyeStrokeIcon"></svg>
        }
      </button>
    }
    <button
      type="button"
      (click)="copy()"
      [class]="
        cn(
          'flex h-full shrink-0 cursor-pointer items-center gap-1.5 rounded-r-md border-l border-line px-3 text-small font-medium transition-colors hover:bg-muted focus-visible:-outline-offset-2 [&_svg]:size-4',
          copiedNow() && 'text-success'
        )
      "
    >
      @if (copiedNow()) {
        <svg [liteIcon]="checkStrokeIcon" class="animate-spring-in"></svg>
      } @else {
        <svg [liteIcon]="copyStrokeIcon"></svg>
      }
      <!-- Both words take the same place, so the field does not change its width. -->
      <span class="grid *:col-start-1 *:row-start-1">
        <span [attr.aria-hidden]="copiedNow() || undefined" [class]="cn(copiedNow() && 'invisible')">{{ l().copy }}</span>
        <span [attr.aria-hidden]="!copiedNow() || undefined" [class]="cn(!copiedNow() && 'invisible')">{{ l().copied }}</span>
      </span>
    </button>
    <span role="status" class="sr-only">{{ copiedNow() ? l().copied : "" }}</span>
  `,
})
export class CopyField extends InnerAttrs {
  /** The text to copy, such as a link or an API key. */
  readonly value = input.required<string>();
  readonly size = input<FieldSize>("md");
  /** Hides the text behind dots, with a button to show it. Copy still copies the real text. */
  readonly secret = input(false, { transform: booleanAttribute });
  readonly labels = input<Partial<typeof LABELS>>();
  readonly copied = output<void>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly shown = linkedSignal(() => !this.secret());
  protected readonly copiedNow = signal(false);
  protected async copy() {
    try {
      await navigator.clipboard.writeText(this.value());
      this.copiedNow.set(true);
      this.copied.emit();
    } catch {
      // The browser refused the clipboard: say nothing rather than a false "Copied". The text can still be selected.
    }
  }
  protected onInputFocus(event: FocusEvent) {
    (event.target as HTMLInputElement).select();
  }
  protected onInputCopy(event: ClipboardEvent) {
    if (this.shown()) return;
    event.preventDefault();
    event.clipboardData?.setData("text/plain", this.value());
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(fieldBox, fieldSizes[this.size()], this.userClass()));
  protected readonly Math = Math;
  protected readonly cn = cn;
  protected readonly fieldText = fieldText;
  protected readonly fieldAction = fieldAction;
  protected readonly eyeSlashStrokeIcon = eyeSlashStrokeIcon;
  protected readonly eyeStrokeIcon = eyeStrokeIcon;
  protected readonly checkStrokeIcon = checkStrokeIcon;
  protected readonly copyStrokeIcon = copyStrokeIcon;
  constructor() {
    super();
    afterRenderEffect((onCleanup) => {
      if (!this.copiedNow()) return;
      const timer = setTimeout(() => this.copiedNow.set(false), 2000);
      onCleanup(() => clearTimeout(timer));
    });
  }
}
