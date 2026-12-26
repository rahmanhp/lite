import { booleanAttribute, Component, computed, ElementRef, inject, input, model, output, signal, viewChild } from "@angular/core";
import { Attrs, InnerAttrs } from "@/lib/attrs";
import { cn } from "@/lib/cn";
import { Portal } from "@/lib/overlay";
import { elementOf, tick, uid } from "@/lib/reactive";
import { useActiveOption } from "./input-utils";
import { floatingPanel } from "./overlay-styles";
import { PersonOption, type PickablePerson } from "./people-picker";
import { Popover, PopoverAnchor, PopoverPanel } from "./popover";

const LABELS = { people: "People to mention" };

/** Text box and the copy behind it: the same type, padding and wrapping, so the marks sit under the words. */
const TEXT = "col-start-1 row-start-1 w-full min-w-0 px-3 py-2 text-small wrap-anywhere whitespace-pre-wrap";

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * A text box where an @ opens a list of people. The names stand out in the text, the list opens at the caret, and the
 * field grows with what is written.
 */
@Component({
  selector: "[liteMentionInput]",
  imports: [Attrs, PersonOption, PopoverAnchor, PopoverPanel, Portal],
  host: { "data-slot": "mention-input", "[style]": "{ minHeight: 'calc(' + rows() + ' * 1.25rem + 1.125rem)' }", "[class]": "classes()" },
  hostDirectives: [Popover],
  template: `
    <div aria-hidden="true" [class]="cn(TEXT, 'pointer-events-none')">
      @for (part of copy(); track $index) {
        @if (part.mark) {
          <mark class="rounded-sm bg-primary-subtle text-link">{{ part.text }}</mark>
        } @else if (part.anchor) {
          <span litePopoverAnchor class="inline"></span>
        } @else {
          <ng-container>{{ part.text }}</ng-container>
        }
      }
      <!-- A last empty line has a height only with something in it. --><ng-container>{{ "​" }}</ng-container>
    </div>
    <!-- The copy behind draws the text; only the caret, the selection and the placeholder show here. -->
    <textarea
      #fieldRef
      rows="1"
      [value]="value()"
      [attr.disabled]="disabled() ? '' : null"
      aria-autocomplete="list"
      aria-haspopup="listbox"
      [attr.aria-controls]="open() ? idNow + '-list' : undefined"
      [attr.aria-activedescendant]="open() && activeOption.active() >= 0 ? idNow + '-' + options()[activeOption.active()].id : undefined"
      (input)="onTextareaInput($event)"
      (select)="onTextareaSelect($event)"
      (keydown)="onTextareaKeydown($event)"
      (blur)="onTextareaBlur($event)"
      [class]="
        cn(TEXT, 'h-full resize-none overflow-hidden bg-transparent text-transparent caret-fg outline-none placeholder:text-fg-subtle')
      "
      [liteAttrs]="this"
    ></textarea>

    <!-- The @ it hangs on is gone when it closes, so it leaves at once. -->
    <div
      *litePortal
      litePopoverPanel
      [aria-label]="l().people"
      align="start"
      side="bottom"
      [sideOffset]="6"
      [collisionPadding]="16"
      (openAutoFocus)="$event.preventDefault()"
      (closeAutoFocus)="$event.preventDefault()"
      (interactOutside)="$event.preventDefault()"
      (mousedown)="$event.preventDefault()"
      [class]="cn(floatingPanel, 'w-60 rounded-md data-[state=closed]:animate-none')"
    >
      <ul
        #listRef
        [attr.id]="idNow + '-list'"
        role="listbox"
        [attr.aria-label]="l().people"
        class="max-h-60 overflow-y-auto overscroll-contain p-1"
      >
        @for (person of options(); track person.id; let i = $index) {
          <li
            litePersonOption
            [attr.id]="idNow + '-' + person.id"
            [person]="person"
            [selected]="false"
            [active]="i === activeOption.active()"
            (click)="pick(i)"
            (pointermove)="i !== activeOption.active() ? activeOption.setActive(i) : null"
          ></li>
        }
      </ul>
    </div>
  `,
})
export class MentionInput extends InnerAttrs {
  protected readonly popover = inject(Popover);
  readonly disabled = input(false, { transform: booleanAttribute });
  override readonly rows = input<number | string | undefined>(3);
  /** The ids of the people in the text. */
  readonly mentioned = output<string[]>();
  readonly people = input.required<PickablePerson[]>();
  readonly value = model("");
  readonly labels = input<Partial<typeof LABELS>>();
  /** Called with what is typed after the @, to load others from a server. */
  readonly search = output<string>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly idNow = uid();
  protected readonly at = signal<{ start: number; query: string } | null>(null);
  private readonly fieldRef = viewChild<unknown, ElementRef<HTMLTextAreaElement>>("fieldRef", { read: ElementRef });
  protected readonly field = elementOf(this.fieldRef);
  private readonly listRef = viewChild<unknown, ElementRef<HTMLUListElement>>("listRef", { read: ElementRef });
  protected readonly list = elementOf(this.listRef);
  // Longest names first, so "@Ayu Pratama" wins over "@Ayu".
  protected readonly names = computed(() =>
    this.people()
      .map((person) => person.name)
      .sort((a, b) => b.length - a.length),
  );
  protected readonly pattern = computed(() =>
    this.names().length > 0 ? new RegExp(`@(?:${this.names().map(escape).join("|")})(?![\\p{L}\\p{N}])`, "gu") : null,
  );
  protected change(next: string) {
    this.value.set(next);
    const pattern = this.pattern();
    const found = new Set(pattern ? next.match(pattern) : []);
    this.mentioned.emit(
      this.people()
        .filter((person) => found.has(`@${person.name}`))
        .map((person) => person.id),
    );
  }
  protected readonly query = computed(() => this.at()?.query.toLowerCase() ?? "");
  protected readonly options = computed(() =>
    this.at()
      ? this.people().filter(
          (person) =>
            person.name
              .toLowerCase()
              .split(/\s+/)
              .some((word) => word.startsWith(this.query())) || person.name.toLowerCase().startsWith(this.query()),
        )
      : [],
  );
  protected readonly open = computed(() => this.at() !== null && this.options().length > 0);
  protected readonly pick = (index: number) => {
    const at = this.at();
    if (!at) return;
    const before = `${this.value().slice(0, at.start)}@${this.options()[index].name} `;
    const caret = before.length;
    this.change(
      before +
        this.value()
          .slice(at.start + 1 + at.query.length)
          .replace(/^ /, ""),
    );
    this.at.set(null);
    void tick().then(() => {
      const field = this.field();
      field?.focus();
      field?.setSelectionRange(caret, caret);
    });
  };
  protected readonly activeOption = useActiveOption(() => this.options().length, this.pick, this.list);
  /** An @ at the start of a word, and up to two words after it, right before the caret. */
  protected look(text: string, end: number) {
    const match = /(?:^|[\s(])@([\p{L}\p{N}'’.-]*(?: [\p{L}\p{N}'’.-]*)?)$/u.exec(text.slice(0, end));
    const next = match ? { start: end - match[1].length - 1, query: match[1] } : null;
    if (next?.query !== this.at()?.query || next?.start !== this.at()?.start) {
      this.at.set(next);
      this.activeOption.setActive(0);
      if (next) this.search.emit(next.query);
    }
  }
  /** The copy of the text in parts: names get a mark, and an empty span at the @ is where the list opens. */
  protected readonly copy = computed(() => {
    const parts: { text: string; mark?: boolean; anchor?: boolean }[] = [];
    const [text, now, pattern] = [this.value(), this.at(), this.pattern()];
    let done = 0;
    const upTo = (end: number) => {
      if (now && now.start >= done && now.start < end) {
        parts.push({ text: text.slice(done, now.start) }, { text: "", anchor: true }, { text: text.slice(now.start, end) });
      } else parts.push({ text: text.slice(done, end) });
      done = end;
    };
    for (const match of pattern ? text.matchAll(pattern) : []) {
      upTo(match.index);
      parts.push({ text: match[0], mark: true });
      done = match.index + match[0].length;
    }
    upTo(text.length);
    return parts.filter((part) => part.text || part.anchor);
  });
  protected onTextareaInput(event: Event) {
    this.change((event.target as HTMLTextAreaElement).value);
    this.look((event.target as HTMLTextAreaElement).value, (event.target as HTMLTextAreaElement).selectionStart);
  }
  protected onTextareaSelect(event: Event) {
    const { selectionStart, selectionEnd } = event.currentTarget as HTMLTextAreaElement;
    if (this.at() && selectionStart === selectionEnd) this.look((event.currentTarget as HTMLTextAreaElement).value, selectionEnd);
  }
  protected onTextareaKeydown(event: KeyboardEvent) {
    if (event.defaultPrevented || !this.open()) return;
    if (event.key === "Tab") {
      event.preventDefault();
      this.pick(this.activeOption.active());
    } else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      this.at.set(null);
    } else this.activeOption.onKeyDown(event);
  }
  protected onTextareaBlur(event: FocusEvent) {
    this.at.set(null);
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "grid w-full min-w-0 rounded-md border border-line bg-bg text-fg transition-colors hover:border-line-strong has-[textarea:focus-visible]:border-link has-[textarea:focus-visible]:ring-1 has-[textarea:focus-visible]:ring-link has-[[aria-invalid=true]]:border-danger has-[textarea:disabled]:bg-muted has-[textarea:disabled]:text-fg-subtle",
      this.userClass(),
    ),
  );
  protected readonly cn = cn;
  protected readonly TEXT = TEXT;
  protected readonly floatingPanel = floatingPanel;
}
