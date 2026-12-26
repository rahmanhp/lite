import {
  afterEveryRender,
  afterNextRender,
  booleanAttribute,
  Component,
  computed,
  DestroyRef,
  Directive,
  forwardRef,
  inject,
  input,
  model,
  output,
  signal,
} from "@angular/core";
import { magnifyingStrokeIcon } from "@liteds/icons-angular";
import { Attrs, InnerAttrs } from "@/lib/attrs";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { hostElement, uid, watch, passClass } from "@/lib/reactive";
import { type Content, Render } from "@/lib/render";
import { menuItem, menuSeparator } from "./overlay-styles";

/** How well an item fits what was typed: 0 or `false` hides it. */
export type CommandFilter = (value: string, search: string) => number | boolean;

/** Every word that was typed has to be somewhere in the item, in any order. */
export const defaultFilter: CommandFilter = (value, search) => {
  const text = value.toLowerCase();
  return search
    .toLowerCase()
    .split(/\s+/)
    .every((word) => text.includes(word));
};

type Option = { text: () => string; group?: string; run: () => void };

/** The search, the highlight and the keys of a Command or a Combobox. */
@Directive()
export abstract class CommandRoot {
  protected abstract accepts(text: string, search: string): number | boolean;
  /** Shows every option, whatever was typed. */
  protected abstract showsAll(): boolean;

  readonly query = signal("");
  /** The id of the highlighted option: focus stays in the search field. */
  readonly active = signal<string | undefined>(undefined);
  readonly inputId = uid();
  readonly listId = uid();
  readonly list = signal<HTMLElement | null>(null);
  readonly ready = signal(false);
  readonly options = signal<ReadonlyMap<string, Option>>(new Map());
  /** The ids that fit what was typed. */
  readonly matches = computed(() => {
    const search = this.query().trim();
    const all = search === "" || this.showsAll();
    return new Set([...this.options()].filter(([, option]) => all || Number(this.accepts(option.text(), search)) > 0).map(([id]) => id));
  });

  constructor() {
    afterNextRender(() => this.ready.set(true));
    const first = () => {
      this.active.set(undefined);
      this.go(this.rows()[0]);
    };
    // After the page shows the new results.
    const later = (run: () => void) => () => void Promise.resolve().then(() => setTimeout(run));
    watch(this.query, later(first));
    watch(
      () => [this.matches(), this.list()] as const,
      later(() => {
        if (!this.rows().some((row) => row.id === this.active())) first();
      }),
    );
  }

  add(id: string, option: Option) {
    this.options.update((options) => new Map(options).set(id, option));
  }
  remove(id: string) {
    this.options.update((options) => new Map([...options].filter(([other]) => other !== id)));
  }

  /** In the order on the page, which is not always the order in which the options came. */
  private rows() {
    const rows = this.list()?.querySelectorAll<HTMLElement>("[role=option]:not([aria-disabled=true])");
    return Array.from(rows ?? []).filter((row) => row.style.display !== "none");
  }
  private go(row?: HTMLElement) {
    if (!row) return;
    this.active.set(row.id);
    row.scrollIntoView?.({ block: "nearest" });
  }
  onKeydown(event: KeyboardEvent) {
    if (event.defaultPrevented || event.isComposing) return;
    const all = this.rows();
    const at = all.findIndex((row) => row.id === this.active());
    const keys: Record<string, () => void> = {
      ArrowDown: () => this.go(all[at + 1]),
      ArrowUp: () => this.go(all[at - 1]),
      Home: () => this.go(all[0]),
      End: () => this.go(all[all.length - 1]),
      Enter: () => (at >= 0 ? this.options().get(all[at].id)?.run() : undefined),
    };
    if (!keys[event.key]) return;
    event.preventDefault();
    keys[event.key]();
  }
}

/** Figma `Web / Command`: search field over grouped results (Results or Empty); filters as you type. */
@Component({
  selector: "[liteCommand]",
  providers: [{ provide: CommandRoot, useExisting: forwardRef(() => Command) }],
  host: { "data-slot": "command", "[class]": "classes()", "(keydown)": "onKeydown($event)" },
  template: `
    @if (label()) {
      <label [attr.for]="inputId" class="sr-only">{{ label() }}</label>
    }
    <ng-content />
  `,
})
export class Command extends CommandRoot {
  /** Names the search field for screen readers. */
  readonly label = input<string>();
  /** Decides which items fit what was typed. By default every word has to be in the item. */
  readonly filter = input<CommandFilter>(defaultFilter);
  /** Turn it off when the results are already filtered, on a server for example. */
  readonly shouldFilter = input(true, { transform: booleanAttribute });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("flex w-full flex-col overflow-hidden rounded-lg border border-line bg-bg text-fg shadow-md", this.userClass()),
  );
  protected accepts(text: string, search: string) {
    return this.filter()(text, search);
  }
  protected showsAll() {
    return !this.shouldFilter();
  }
}

/** Shown when nothing fits what was typed. */
@Directive({
  selector: "[liteCommandEmpty]",
  host: { role: "presentation", "[style.display]": "shown() ? null : 'none'", "[class]": "classes()" },
})
export class CommandEmpty {
  private readonly command = inject(CommandRoot);
  protected readonly shown = computed(() => this.command.ready() && this.command.matches().size === 0);
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("py-8 text-center text-small text-fg-muted", this.userClass()));
}

/** A group with its Caption label (`heading`). It hides when none of its items fit. */
@Component({
  selector: "[liteCommandGroup]",
  imports: [Render],
  host: { role: "presentation", "[style.display]": "shown() ? null : 'none'", "[class]": "classes()" },
  template: `
    @if (heading()) {
      <div [id]="id" aria-hidden="true" class="flex h-7 items-center px-2 text-caption font-medium text-fg-muted">
        <ng-container *liteRender="heading(); let text">{{ text }}</ng-container>
      </div>
    }
    <div role="group" [attr.aria-labelledby]="heading() ? id : null">
      <ng-content />
    </div>
  `,
})
export class CommandGroup {
  private readonly command = inject(CommandRoot);
  readonly heading = input<Content>();
  readonly id = uid();
  protected readonly shown = computed(() => {
    const options = this.command.options();
    return !this.command.ready() || [...this.command.matches()].some((option) => options.get(option)?.group === this.id);
  });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex flex-col gap-0.5", this.userClass()));
}

/** The bare search field of a Command or a Combobox. */
@Directive({
  selector: "input[liteCommandSearch]",
  host: {
    "[attr.id]": "ownId() ?? command.inputId",
    type: "text",
    role: "combobox",
    autocomplete: "off",
    autocorrect: "off",
    "[attr.spellcheck]": "false",
    "aria-autocomplete": "list",
    "[attr.aria-expanded]": "expanded()",
    "[attr.aria-controls]": "expanded() ? command.listId : null",
    "[attr.aria-activedescendant]": "expanded() ? command.active() : null",
    "[value]": "command.query()",
    "(input)": "onInput($event)",
  },
})
export class CommandSearch {
  readonly value = model<string>();
  readonly expanded = input(true, { transform: booleanAttribute });
  protected readonly command = inject(CommandRoot);
  protected onInput(event: Event) {
    const text = (event.target as HTMLInputElement).value;
    if (this.value() === undefined) this.command.query.set(text);
    this.value.set(text);
  }
  readonly ownId = input<string>(undefined, { alias: "id" });
  constructor() {
    watch(
      () => this.value(),
      (next) => {
        if (next !== undefined) this.command.query.set(next);
      },
      true,
    );
  }
}

/** The 48px search row; give it an `aria-label` or a visible label. */
@Component({
  selector: "[liteCommandInput]",
  imports: [Attrs, CommandSearch, Icon],
  host: { "data-slot": "command-input" },
  template: `
    <svg [liteIcon]="magnifyingStrokeIcon" class="size-4.5 shrink-0 text-fg-muted"></svg>
    <input
      liteCommandSearch
      [value]="value()"
      [class]="cn('h-full w-full min-w-0 bg-transparent text-body outline-none placeholder:text-fg-subtle', userClass())"
      [liteAttrs]="this"
      (valueChange)="value.set($event)"
    />
  `,
})
export class CommandInput extends InnerAttrs {
  /** What was typed. Leave it out to let Command keep it. */
  readonly value = model<string>();
  readonly userClass = input("", { alias: "class" });
  protected readonly magnifyingStrokeIcon = magnifyingStrokeIcon;
  protected readonly cn = cn;
  constructor() {
    super();
    passClass("flex h-12 items-center gap-2.5 border-b border-line px-4");
  }
}

@Directive({
  selector: "[liteCommandItem]",
  host: {
    "[id]": "id",
    "data-slot": "command-item",
    role: "option",
    "[style.display]": "shown() ? null : 'none'",
    "[attr.aria-selected]": "active()",
    "[attr.data-selected]": "active()",
    "[attr.aria-disabled]": "disabled()",
    "[attr.data-disabled]": "disabled()",
    "(pointermove)": "highlight()",
    "(click)": "run()",
    "[class]": "classes()",
  },
})
export class CommandItem {
  private readonly command = inject(CommandRoot);
  /** What the search looks at. The words in the item when left out. */
  readonly value = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  /** A press, or Enter while it is highlighted. */
  readonly selected = output<void>();
  protected readonly id = uid();
  protected readonly shown = computed(() => this.command.matches().has(this.id));
  protected readonly active = computed(() => this.command.active() === this.id);
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(menuItem, "data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50", this.userClass()),
  );

  constructor() {
    const element = hostElement();
    // An option without a `value` goes by the words in it.
    const words = signal("");
    afterEveryRender(() => words.set(element.textContent?.trim() ?? ""));
    const group = inject(CommandGroup, { optional: true })?.id;
    this.command.add(this.id, { text: () => this.value() ?? words(), group, run: () => this.run() });
    inject(DestroyRef).onDestroy(() => this.command.remove(this.id));
  }
  protected highlight() {
    if (!this.disabled()) this.command.active.set(this.id);
  }
  protected run() {
    if (!this.disabled()) this.selected.emit();
  }
}

@Directive({
  selector: "[liteCommandList]",
  host: {
    "[attr.id]": "ownId() ?? command.listId",
    "data-slot": "command-list",
    role: "listbox",
    tabindex: "-1",
    "[attr.aria-label]": "ariaLabel() ?? label()",
    "[class]": "classes()",
  },
})
export class CommandList {
  /** Names the results for screen readers. */
  readonly label = input("Suggestions");
  protected readonly command = inject(CommandRoot);
  private readonly element = hostElement<HTMLDivElement>();
  readonly ownId = input<string>(undefined, { alias: "id" });
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("max-h-75 overflow-y-auto bg-bg px-1 pt-1 pb-2", this.userClass()));
  constructor() {
    afterNextRender(() => this.command.list.set(this.element));
    inject(DestroyRef).onDestroy(() => this.command.list.set(null));
  }
}

/** Decorative: a listbox may only hold options and groups, so the line is hidden from assistive tech. */
@Directive({
  selector: "[liteCommandSeparator]",
  host: { "aria-hidden": "true", "[style.display]": "command.query().trim() ? 'none' : null", "[class]": "classes()" },
})
export class CommandSeparator {
  protected readonly command = inject(CommandRoot);
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(menuSeparator, "mx-0 my-1", this.userClass()));
}

@Directive({ selector: "[liteCommandShortcut]", host: { "aria-hidden": "true", "[class]": "classes()" } })
export class CommandShortcut {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("ml-auto pl-4 text-caption text-fg-muted", this.userClass()));
}
