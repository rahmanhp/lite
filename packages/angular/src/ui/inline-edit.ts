import { booleanAttribute, Component, computed, ElementRef, input, model, signal, viewChild } from "@angular/core";
import { pencilStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { elementOf, uid } from "@/lib/reactive";
import { Spinner } from "./spinner";
import { Focus } from "@/lib/focus";

const LABELS = { edit: "Edit {name}", saving: "Saving", error: "Your change was not saved. Try again." };

const box = "-mx-2 rounded-md border px-2 py-1";

/**
 * Text that turns into a field when people press it. Enter or a click elsewhere saves, Escape brings the old text
 * back. It takes the type style around it, so a heading stays a heading while it is edited.
 */
@Component({
  selector: "[liteInlineEdit]",
  imports: [Focus, Icon, Spinner],
  host: { "[attr.placeholder]": "null", "data-slot": "inline-edit", "[class]": "classes()" },
  template: `
    @if (editing()) {
      <span class="relative flex">
        <input
          [value]="draft()"
          (input)="draft.set($any($event.target).value)"
          liteFocus
          [attr.aria-label]="label()"
          [attr.aria-invalid]="status() === 'error' || undefined"
          [attr.aria-describedby]="status() === 'error' ? id + '-error' : undefined"
          [attr.readonly]="status() === 'saving' ? '' : null"
          [attr.placeholder]="placeholder()"
          (focus)="$any($event.target).select()"
          (blur)="save(false)"
          (keydown)="onInputKeydown($event)"
          [class]="
            cn(
              box,
              'w-[calc(100%+1rem)] min-w-0 border-link bg-bg ring-1 ring-link outline-none placeholder:text-fg-subtle aria-invalid:border-danger aria-invalid:ring-danger',
              status() === 'saving' && 'pr-9 text-fg-muted'
            )
          "
        />
        @if (status() === "saving") {
          <svg liteSpinner [size]="16" [label]="l().saving" class="absolute top-1/2 right-1 -mt-2"></svg>
        }
      </span>
    } @else {
      <button
        #buttonRef
        type="button"
        [attr.disabled]="disabled() ? '' : null"
        (click)="draft.set(value())"
        [class]="
          cn(
            box,
            'group/edit flex max-w-[calc(100%+1rem)] min-w-0 cursor-text items-center gap-2 self-start border-transparent text-left transition-colors hover:bg-muted disabled:cursor-default disabled:hover:bg-transparent'
          )
        "
      >
        <span class="sr-only">{{ l().edit.replace("{name}", label()) }},</span>
        <span [class]="cn('truncate', !value() && 'text-fg-muted')">{{ value() || placeholder() }}</span>
        @if (!disabled()) {
          <svg
            [liteIcon]="pencilStrokeIcon"
            class="size-4 shrink-0 text-fg-muted opacity-0 transition-opacity group-hover/edit:opacity-100 group-focus-visible/edit:opacity-100 pointer-coarse:opacity-100"
          ></svg>
        }
      </button>
    }
    <p [attr.id]="id + '-error'" role="status" class="text-caption font-regular text-danger empty:hidden">
      {{ status() === "error" ? l().error : "" }}
    </p>
  `,
})
export class InlineEdit {
  /** What the text is, such as "Project name". Names the button and the field. */
  readonly label = input.required<string>();
  readonly value = model("");
  /** Called with the new text by Enter or when the field loses focus. While a promise runs the field waits; if it fails, the field stays open. */
  readonly onSave = input<((value: string) => void | Promise<unknown>) | undefined>();
  /** Shown while there is no text. */
  readonly placeholder = input<string>();
  /** An empty text is not saved: the old one comes back. */
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly id = uid();
  protected readonly draft = signal<string | null>(null);
  protected readonly status = signal<"idle" | "saving" | "error">("idle");
  private readonly buttonRef = viewChild<unknown, ElementRef<HTMLButtonElement>>("buttonRef", { read: ElementRef });
  protected readonly button = elementOf(this.buttonRef);
  protected readonly editing = computed(() => this.draft() !== null);
  protected close(refocus: boolean) {
    this.draft.set(null);
    this.status.set("idle");
    // The button comes back in the next frame.
    if (refocus) requestAnimationFrame(() => this.button()?.focus());
  }
  protected async save(refocus: boolean) {
    if (this.draft() === null || this.status() === "saving") return;
    const next = this.draft()!.trim();
    if (next === this.value() || (this.required() && next === "")) return this.close(refocus);
    try {
      const result = this.onSave()?.(next);
      if (result instanceof Promise) {
        this.status.set("saving");
        await result;
      }
      this.value.set(next);
      this.close(refocus);
    } catch {
      this.status.set("error");
    }
  }
  protected onInputKeydown(event: KeyboardEvent) {
    if (event.isComposing) return;
    if (event.key === "Enter") {
      event.preventDefault();
      this.save(true);
    } else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      this.close(true);
    }
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex min-w-0 flex-col gap-1", this.userClass()));
  protected readonly cn = cn;
  protected readonly box = box;
  protected readonly pencilStrokeIcon = pencilStrokeIcon;
}
