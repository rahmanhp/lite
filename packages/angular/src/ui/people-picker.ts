import {
  booleanAttribute,
  Component,
  computed,
  ElementRef,
  inject,
  forwardRef,
  input,
  model,
  numberAttribute,
  output,
  signal,
  viewChild,
} from "@angular/core";
import { checkStrokeIcon } from "@liteds/icons-angular";
import { Attrs, InnerAttrs } from "@/lib/attrs";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";
import { elementOf, uid } from "@/lib/reactive";
import { Avatar, AvatarFallback, AvatarImage, type AvatarSize } from "./avatar";
import { fieldBox, fieldText, fill, useActiveOption } from "./input-utils";
import { floatingPanel, menuItem } from "./overlay-styles";
import { Popover, PopoverAnchor, PopoverPanel } from "./popover";
import { TagChip, tagKeyDown } from "./tag-input";

export type PickablePerson = {
  id: string;
  name: string;
  /** Second line, such as an email address or a team. */
  detail?: string;
  /** Picture. Without one, the initials are shown. */
  src?: string;
};

const LABELS = {
  people: "People",
  empty: "No one found",
  remove: "Remove {name}",
  added: "{name} added",
  removed: "{name} removed",
};

export const initialsOf = (name: string) => {
  const words = name.trim().split(/\s+/);
  return `${words[0]?.[0] ?? ""}${words.length > 1 ? words[words.length - 1][0] : ""}`.toUpperCase();
};

/** A person's picture or initials next to their name. */
@Component({
  selector: "[litePersonAvatar]",
  imports: [AvatarFallback, AvatarImage],
  providers: [{ provide: Avatar, useExisting: forwardRef(() => PersonAvatar) }],
  host: { "aria-hidden": "true" },
  template: `
    @if (person().src; as src) {
      <img liteAvatarImage [src]="src" alt="" />
    }
    <span liteAvatarFallback>{{ initialsOf(person().name) }}</span>
  `,
})
export class PersonAvatar extends Avatar {
  readonly person = input.required<PickablePerson>();
  override readonly size = input<AvatarSize>(24);
  protected readonly initialsOf = initialsOf;
}

/** One person in a list of options: avatar, name and detail. Shared by People Picker and Mention Input. */
@Component({
  selector: "[litePersonOption]",
  imports: [Icon, PersonAvatar],
  host: {
    role: "option",
    "[attr.aria-selected]": "selected()",
    "[attr.data-highlighted]": "active() ? '' : undefined",
    "[class]": "classes()",
  },
  template: `
    <span litePersonAvatar [person]="person()"></span>
    <span class="flex min-w-0 flex-1 flex-col">
      <span class="truncate">{{ person().name }}</span>
      @if (person().detail) {
        <span class="truncate text-caption text-fg-muted">{{ person().detail }}</span>
      }
    </span>
    @if (selected()) {
      <svg [liteIcon]="checkStrokeIcon" class="text-fg!"></svg>
    }
  `,
})
export class PersonOption {
  readonly person = input.required<PickablePerson>();
  readonly selected = input(false, { transform: booleanAttribute });
  readonly active = input(false, { transform: booleanAttribute });
  protected readonly classes = computed(() => cn(menuItem, "h-auto min-h-10 py-1"));
  protected readonly checkStrokeIcon = checkStrokeIcon;
}

/** People to assign, invite or share with: type a name, choose from the list, and each one becomes a tag with a picture. */
@Component({
  selector: "[litePeoplePicker]",
  imports: [Attrs, PersonAvatar, PersonOption, PopoverPanel, Portal, TagChip],
  host: { "data-slot": "people-picker", "(mousedown)": "onDivMousedown($event)", "[class]": "classes()" },
  hostDirectives: [Popover, PopoverAnchor],
  template: `
    <ul role="list" [attr.aria-label]="l().people" class="contents">
      @for (person of chosen(); track person.id) {
        <li
          liteTagChip
          [disabled]="disabled()"
          [onRemove]="() => run(person)"
          [removeLabel]="fill(l().remove, { name: person.name })"
          (keyDown)="tagKeyDown($event, field(), () => remove(person))"
          [leading]="leadingContent"
        >
          <ng-template #leadingContent> <span litePersonAvatar [person]="person" class="size-5"></span> </ng-template>{{ person.name }}
        </li>
      }
    </ul>
    <input
      #fieldRef
      role="combobox"
      [attr.aria-expanded]="popover.open()"
      aria-autocomplete="list"
      [attr.aria-controls]="popover.open() ? idNow + '-list' : undefined"
      [attr.aria-activedescendant]="
        popover.open() && activeOption.active() >= 0 ? idNow + '-' + rowsNow()[activeOption.active()].id : undefined
      "
      autocomplete="off"
      [value]="query()"
      [attr.disabled]="disabled() ? '' : null"
      [attr.placeholder]="chosen().length === 0 ? placeholder() : undefined"
      (input)="onInputInput($event)"
      (keydown)="onInputKeydown($event)"
      [class]="cn(fieldText, 'h-6 w-auto min-w-20 flex-1 px-1.5')"
      [liteAttrs]="this"
    />
    @if (name()) {
      @for (personId of value(); track personId) {
        <input type="hidden" [attr.name]="name()" [value]="personId" />
      }
    }
    <span role="status" class="sr-only">{{ said() }}</span>

    <!-- A press on an option keeps the focus in the field. -->
    <div
      *litePortal
      litePopoverPanel
      [aria-label]="l().people"
      align="start"
      [sideOffset]="4"
      [collisionPadding]="16"
      (openAutoFocus)="$event.preventDefault()"
      (closeAutoFocus)="$event.preventDefault()"
      (interactOutside)="onPopoverContentInteractOutside($event)"
      (mousedown)="$event.preventDefault()"
      [class]="cn(floatingPanel, 'w-(--radix-popover-trigger-width) min-w-56 rounded-md')"
    >
      <ul
        #listRef
        [attr.id]="idNow + '-list'"
        role="listbox"
        [attr.aria-label]="l().people"
        [attr.aria-multiselectable]="max() > 1"
        [class]="cn('max-h-60 overflow-y-auto overscroll-contain p-1', rowsNow().length === 0 && 'hidden')"
      >
        @for (person of rowsNow(); track person.id; let i = $index) {
          <li
            litePersonOption
            [attr.id]="idNow + '-' + person.id"
            [person]="person"
            [selected]="value().includes(person.id)"
            [active]="i === activeOption.active()"
            (click)="toggle(i)"
            (pointermove)="i !== activeOption.active() ? activeOption.setActive(i) : null"
          ></li>
        }
      </ul>
      <p role="status" class="px-3 py-6 text-center text-small text-fg-muted empty:hidden">{{ rowsNow().length === 0 ? l().empty : "" }}</p>
    </div>
  `,
})
export class PeoplePicker extends InnerAttrs {
  protected readonly popover = inject(Popover);
  readonly disabled = input(false, { transform: booleanAttribute });
  override readonly name = input<string>();
  readonly max = input(Infinity, { transform: numberAttribute });
  override readonly placeholder = input<string>();
  readonly people = input.required<PickablePerson[]>();
  /** Ids of the chosen people. */
  readonly value = model<string[]>([]);
  readonly labels = input<Partial<typeof LABELS>>();
  /** Called while people type, to load others from a server. Set `people` to the result. */
  readonly search = output<string>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly idNow = uid();
  protected readonly query = signal("");
  protected readonly said = signal("");
  private readonly boxRef = viewChild<unknown, ElementRef<HTMLDivElement>>("boxRef", { read: ElementRef });
  protected readonly box = elementOf(this.boxRef);
  private readonly fieldRef = viewChild<unknown, ElementRef<HTMLInputElement>>("fieldRef", { read: ElementRef });
  protected readonly field = elementOf(this.fieldRef);
  private readonly listRef = viewChild<unknown, ElementRef<HTMLUListElement>>("listRef", { read: ElementRef });
  protected readonly list = elementOf(this.listRef);
  // People who were chosen stay known after a search returns others.
  protected readonly known = signal<Record<string, PickablePerson>>({});
  protected find(personId: string) {
    return this.people().find((person) => person.id === personId) ?? this.known()[personId];
  }
  protected readonly chosen = computed(() => this.value().flatMap((personId) => this.find(personId) ?? []));
  protected readonly words = computed(() => this.query().trim().toLowerCase());
  protected readonly rowsNow = computed(() =>
    this.people().filter((person) => `${person.name} ${person.detail ?? ""}`.toLowerCase().includes(this.words())),
  );
  protected searchNow(text: string) {
    this.query.set(text);
    this.search.emit(text);
  }
  protected remove(person: PickablePerson) {
    this.value.set(this.value().filter((other) => other !== person.id));
    this.said.set(fill(this.l().removed, { name: person.name }));
  }
  protected readonly toggle = (index: number) => {
    const person = this.rowsNow()[index];
    if (this.value().includes(person.id)) this.remove(person);
    else {
      if (this.max() > 1 && this.value().length >= this.max()) return;
      this.known.set({ ...this.known(), [person.id]: person });
      const count = this.value().length + 1;
      this.value.set(this.max() === 1 ? [person.id] : [...this.value(), person.id]);
      this.said.set(fill(this.l().added, { name: person.name }));
      if (count >= this.max()) this.popover.open.set(false);
    }
    this.searchNow("");
    this.field()?.focus();
  };
  protected readonly activeOption = useActiveOption(() => this.rowsNow().length, this.toggle, this.list);
  protected onDivMousedown(event: MouseEvent) {
    if (this.disabled() || (event.target as Element).closest("button")) return;
    if (!(event.target as Element).closest("input")) event.preventDefault();
    this.field()?.focus();
    this.popover.open.set(true);
  }
  protected onInputInput(event: Event) {
    this.searchNow((event.target as HTMLInputElement).value);
    this.activeOption.setActive(0);
    this.popover.open.set(true);
  }
  protected onInputKeydown(event: KeyboardEvent) {
    if (event.defaultPrevented) return;
    if (!this.popover.open() && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      event.preventDefault();
      this.popover.open.set(true);
    } else if (this.popover.open() && this.activeOption.onKeyDown(event)) return;
    else if ((event.key === "Backspace" || event.key === "ArrowLeft") && this.query() === "" && this.chosen().length > 0) {
      event.preventDefault();
      const buttons = this.box()?.querySelectorAll<HTMLElement>("[data-slot=tag-chip-remove]");
      buttons?.[buttons.length - 1]?.focus();
    } else if (event.key === "Tab") this.popover.open.set(false);
  }
  protected onPopoverContentInteractOutside(event: Event) {
    if (this.box()?.contains(event.target as Node)) event.preventDefault();
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(fieldBox, "min-h-9 cursor-text flex-wrap gap-1.5 px-1.5 py-1.25 text-small", this.userClass()),
  );
  protected run(person: any) {
    this.remove(person);
    this.field()?.focus();
  }
  protected readonly fill = fill;
  protected readonly tagKeyDown = tagKeyDown;
  protected readonly cn = cn;
  protected readonly fieldText = fieldText;
  protected readonly floatingPanel = floatingPanel;
}
