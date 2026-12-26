import { booleanAttribute, Component, computed, ElementRef, input, model, numberAttribute, output, signal, viewChild } from "@angular/core";
import { cancelStrokeIcon } from "@liteds/icons-angular";
import { Attrs, InnerAttrs } from "@/lib/attrs";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { elementOf } from "@/lib/reactive";
import { type Content, Render } from "@/lib/render";
import { fieldBox, fieldText, fill, useShown } from "./input-utils";

const LABELS = {
  tags: "Tags",
  remove: "Remove {tag}",
  removed: "{tag} removed",
  added: "{tag} added",
  exists: "{tag} is already there",
};

/** Keys on a tag's remove button: arrows move, Backspace and Delete remove, any other text goes to the field. */
export function tagKeyDown(event: KeyboardEvent, field: HTMLInputElement | null, remove: () => void) {
  const buttons = Array.from(
    (event.currentTarget as HTMLButtonElement).closest("ul")?.querySelectorAll<HTMLElement>("[data-slot=tag-chip-remove]") ?? [],
  );
  const at = buttons.indexOf(event.currentTarget as HTMLButtonElement);
  if (event.key === "ArrowLeft") buttons[Math.max(0, at - 1)]?.focus();
  else if (event.key === "ArrowRight") (buttons[at + 1] ?? field)?.focus();
  else if (event.key === "Backspace" || event.key === "Delete") {
    (buttons[at - 1] ?? field)?.focus();
    remove();
  } else return;
  event.preventDefault();
}

/** One value inside a field, with a button to remove it. Shared by Tag Input, People Picker and Mention Input. */
@Component({
  selector: "[liteTagChip]",
  imports: [Icon, Render],
  host: { "data-slot": "tag-chip", "[class]": "classes()" },
  template: `
    <ng-container *liteRender="leading(); let text">{{ text }}</ng-container>
    <span class="truncate">
      <ng-content />
    </span>
    <!-- Backspace and the arrow keys reach it from the field, so the tags don't add stops to the Tab order. -->
    @if (onRemove() && !disabled()) {
      <button
        type="button"
        tabindex="-1"
        data-slot="tag-chip-remove"
        [attr.aria-label]="removeLabel()"
        (click)="onRemove()?.()"
        (keydown)="keyDown.emit($event)"
        class="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-current opacity-70 hover:opacity-100 focus-visible:-outline-offset-2 focus-visible:opacity-100"
      >
        <svg [liteIcon]="cancelStrokeIcon" class="size-3"></svg>
      </button>
    }
  `,
})
export class TagChip {
  /** Picture before the text, such as an avatar. */
  readonly leading = input<Content>();
  readonly invalid = input(false, { transform: booleanAttribute });
  /** Shows the remove button when set. */
  readonly onRemove = input<(() => void) | undefined>();
  readonly removeLabel = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Arrow keys and Backspace on the remove button. */
  readonly keyDown = output<KeyboardEvent>();
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "flex h-6 max-w-full min-w-0 animate-spring-in items-center gap-1 rounded-sm bg-muted text-caption text-fg has-[button:focus-visible]:bg-primary-subtle",
      this.leading() ? "pl-0.5" : "pl-2",
      (!this.onRemove() || this.disabled()) && "pr-2",
      this.disabled() && "border border-line bg-transparent text-fg-muted",
      this.invalid() && "bg-danger-subtle text-danger",
      this.userClass(),
    ),
  );
  protected readonly cancelStrokeIcon = cancelStrokeIcon;
}

/**
 * Several short values in one field. Enter or a comma adds what was typed, a pasted list becomes many tags, and
 * Backspace in the empty field goes back to the last tag.
 */
@Component({
  selector: "[liteTagInput]",
  imports: [Attrs, TagChip],
  host: { "data-slot": "tag-input", "(mousedown)": "onDivMousedown($event)", "[class]": "classes()" },
  template: `
    @let repeat = this.repeat();
    <ul role="list" [attr.aria-label]="l().tags" class="contents">
      <!-- A tag that is typed twice shakes: a new key starts the animation again. -->
      @for (tag of value(); track keyOf(tag)) {
        <li
          liteTagChip
          [invalid]="!valid(tag)"
          [disabled]="disabled()"
          [onRemove]="() => run(tag)"
          [removeLabel]="fill(l().remove, { tag: tag })"
          (keyDown)="tagKeyDown($event, field(), () => remove(tag))"
          [class]="cn(repeat?.tag === tag && 'animate-shake')"
        >
          {{ tag }}
        </li>
      }
    </ul>
    <input
      #fieldRef
      type="text"
      autocomplete="off"
      [value]="text()"
      [attr.disabled]="disabled() ? '' : null"
      [attr.readonly]="value().length >= max() ? '' : null"
      [attr.placeholder]="value().length === 0 ? placeholder() : undefined"
      (input)="onInputInput($event)"
      (paste)="onInputPaste($event)"
      (keydown)="onInputKeydown($event)"
      (blur)="onInputBlur($event)"
      [class]="cn(fieldText, 'h-6 w-auto min-w-20 flex-1 px-1.5')"
      [liteAttrs]="this"
    />
    @if (name()) {
      @for (tag of value(); track tag) {
        <input type="hidden" [attr.name]="name()" [value]="tag" />
      }
    }
    <span role="status" class="sr-only">{{ said() }}</span>
  `,
})
export class TagInput extends InnerAttrs {
  readonly disabled = input(false, { transform: booleanAttribute });
  override readonly name = input<string>();
  override readonly placeholder = input<string>();
  readonly value = model<string[]>([]);
  /** The most tags the field takes. */
  readonly max = input(Infinity, { transform: numberAttribute });
  /** A regular expression every tag should match, such as an email address. Tags that don't are shown as errors. */
  readonly pattern = input<string>();
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly text = signal("");
  protected keyOf(tag: string) {
    const repeat = this.repeat();
    return repeat?.tag === tag ? `${tag}-${repeat.count}` : tag;
  }
  protected readonly repeat = signal<{ tag: string; count: number } | null>(null);
  protected readonly said = signal("");
  private readonly fieldRef = viewChild<unknown, ElementRef<HTMLInputElement>>("fieldRef", { read: ElementRef });
  protected readonly field = elementOf(this.fieldRef);
  protected readonly settle = useShown(this.field, () => this.text());
  protected valid(tag: string) {
    const pattern = this.pattern();
    return !pattern || new RegExp(pattern, "u").test(tag);
  }
  protected add(raw: string) {
    const next = [...this.value()];
    let twice = "";
    for (const part of raw.split(/[,;\n\t]/)) {
      const tag = part.trim();
      if (!tag || next.length >= this.max()) continue;
      const same = next.find((other) => other.toLowerCase() === tag.toLowerCase());
      if (same) twice = same;
      else next.push(tag);
    }
    if (next.length > this.value().length) {
      this.said.set(fill(this.l().added, { tag: next.slice(this.value().length).join(", ") }));
      this.value.set(next);
    } else if (twice) {
      this.repeat.set({ tag: twice, count: (this.repeat()?.count ?? 0) + 1 });
      this.said.set(fill(this.l().exists, { tag: twice }));
    }
    this.text.set("");
  }
  protected remove(tag: string) {
    this.value.set(this.value().filter((other) => other !== tag));
    this.said.set(fill(this.l().removed, { tag }));
  }
  protected onDivMousedown(event: MouseEvent) {
    if ((event.target as Element).closest("button, input")) return;
    event.preventDefault();
    this.field()?.focus();
  }
  protected onInputInput(event: Event) {
    const next = (event.target as HTMLInputElement).value;
    this.settle();
    if (/[,;]$/.test(next)) this.add(next);
    else this.text.set(next);
  }
  protected onInputPaste(event: ClipboardEvent) {
    const pasted = event.clipboardData?.getData("text") ?? "";
    if (event.defaultPrevented || !/[,;\n\t]/.test(pasted)) return;
    event.preventDefault();
    this.add(this.text() + pasted);
  }
  protected onInputKeydown(event: KeyboardEvent) {
    if (event.defaultPrevented || event.isComposing) return;
    if (event.key === "Enter" && this.text().trim()) {
      event.preventDefault();
      this.add(this.text());
    } else if ((event.key === "Backspace" || event.key === "ArrowLeft") && this.text() === "" && this.value().length > 0) {
      event.preventDefault();
      const buttons = (event.currentTarget as HTMLInputElement).parentElement?.querySelectorAll<HTMLElement>("[data-slot=tag-chip-remove]");
      buttons?.[buttons.length - 1]?.focus();
    }
  }
  protected onInputBlur(event: FocusEvent) {
    if (this.text().trim()) this.add(this.text());
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(fieldBox, "min-h-9 cursor-text flex-wrap gap-1.5 px-1.5 py-1.25 text-small", this.userClass()),
  );
  protected run(tag: any) {
    this.remove(tag);
    this.field()?.focus();
  }
  protected readonly fill = fill;
  protected readonly tagKeyDown = tagKeyDown;
  protected readonly cn = cn;
  protected readonly fieldText = fieldText;
}
