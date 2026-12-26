import { isPlatformBrowser } from "@angular/common";
import {
  Component,
  DestroyRef,
  Directive,
  PLATFORM_ID,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChild,
  forwardRef,
  inject,
  input,
  model,
  signal,
  untracked,
} from "@angular/core";
import { checkStrokeIcon, chevronDownStrokeIcon } from "@liteds/icons-angular";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { formControl } from "@/lib/form";
import { Icon } from "@/lib/icon";
import { Menu, MenuItem, MenuPanel, typeahead } from "@/lib/menu";
import { Overlay, Portal, registerTrigger } from "@/lib/overlay";
import { hostElement } from "@/lib/reactive";
import { menuItemDisabled, menuLabel, menuPanel, menuSeparator } from "./overlay-styles";

/**
 * One choice from a list. It has no element of its own: `<ng-container liteSelect [(value)]="role">` around the trigger
 * and `<div *litePortal liteSelectContent>`.
 */
@Directive({
  selector: "[liteSelect]",
  providers: [
    { provide: Overlay, useExisting: forwardRef(() => Select) },
    { provide: Menu, useExisting: forwardRef(() => Select) },
  ],
})
export class Select extends Menu {
  override readonly name: string = "select";
  readonly value = model<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  /** The name of the value in a form. */
  readonly formName = input<string>(undefined, { alias: "name" });
  readonly isDisabled = formControl(this.value, this.disabled);
  readonly items = new Set<SelectItem>();
  /** The options in order, with their words: the trigger shows them while the list is closed. */
  readonly options = signal<{ value: string; text: string; disabled: boolean }[]>([]);
  private readonly portal = contentChild(Portal);
  private readonly host = hostElement();

  constructor() {
    super();
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    afterRenderEffect(() => {
      const portal = this.portal();
      this.value();
      if (!portal || this.open()) return;
      untracked(() => {
        // The list is not on the page while it is closed, so it is made once to read the words.
        const view = portal.template.createEmbeddedView(null);
        view.detectChanges();
        this.options.set([...this.items].map((item) => ({ value: item.value(), text: item.text(), disabled: item.disabled() })));
        view.destroy();
      });
    });
  }
  override setOpen(open: boolean) {
    super.setOpen(open);
    // For the forms of Angular: people were here.
    if (!open) this.host.dispatchEvent(new Event("focusout"));
  }
}

@Directive({ selector: "[liteSelectGroup]", host: { role: "group" } })
export class SelectGroup {}

/** The chosen option in the trigger, or the placeholder. */
@Component({
  selector: "[liteSelectValue]",
  host: { style: "pointer-events: none", "[attr.placeholder]": "null" },
  template: `<ng-content>{{ text() }}</ng-content>`,
})
export class SelectValue {
  private readonly root = inject(Select);
  readonly placeholder = input("");
  protected readonly text = computed(() => {
    const value = this.root.value();
    return value ? (this.root.options().find((option) => option.value === value)?.text ?? "") : this.placeholder();
  });
}

/** Figma `Web / Select`: the Input box (sm 32, md 36, lg 44) with a chevron; `link` border while open. */
export const selectTriggerVariants = cva(
  "flex w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-md border border-line bg-bg text-left text-fg transition-colors hover:border-line-strong focus-visible:border-link focus-visible:ring-1 focus-visible:ring-link focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-muted disabled:text-fg-subtle aria-invalid:border-danger data-[placeholder]:text-fg-muted data-[state=open]:border-link [&>span]:truncate",
  {
    variants: {
      size: {
        sm: "h-8 px-2.5 text-small",
        md: "h-9 px-3 text-small",
        lg: "h-11 px-3.5 text-body",
      },
    },
    defaultVariants: { size: "md" },
  },
);

@Component({
  selector: "[liteSelectTrigger]",
  imports: [Icon],
  host: {
    type: "button",
    role: "combobox",
    "data-slot": "select-trigger",
    "aria-autocomplete": "none",
    "[attr.aria-expanded]": "root.open()",
    "[attr.aria-controls]": "root.open() ? root.id : null",
    "[attr.aria-required]": "root.required() || null",
    "[attr.data-state]": "root.state()",
    "[attr.data-placeholder]": "root.value() ? null : ''",
    "[attr.data-disabled]": "isDisabled() ? '' : null",
    "[attr.disabled]": "isDisabled() ? '' : null",
    "[class]": "classes()",
    "(pointerdown)": "onPress($event)",
    "(click)": "onClick()",
    "(keydown)": "onKey($event)",
  },
  template: `
    <ng-content />
    <svg [liteIcon]="chevronDownStrokeIcon" class="size-4 shrink-0 text-fg-muted"></svg>
    @if (root.formName()) {
      <input type="hidden" aria-hidden="true" [name]="root.formName()" [value]="root.value() ?? ''" />
    }
  `,
})
export class SelectTrigger {
  protected readonly root = inject(Select);
  readonly size = input<"sm" | "md" | "lg">();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(selectTriggerVariants({ size: this.size() }), this.userClass()));
  protected readonly isDisabled = computed(() => this.disabled() || this.root.isDisabled());
  protected readonly chevronDownStrokeIcon = chevronDownStrokeIcon;
  private readonly find = typeahead();
  private pressed = false;

  constructor() {
    registerTrigger(this.root, hostElement());
  }
  protected onPress(event: PointerEvent) {
    // A mouse opens it on the way down, a finger when it lifts, so scrolling over it does nothing.
    if (event.button !== 0 || event.ctrlKey || event.pointerType === "touch" || this.isDisabled()) return;
    this.pressed = true;
    this.root.toggle();
    event.preventDefault();
  }
  protected onClick() {
    if (!this.pressed && !this.isDisabled()) this.root.toggle();
    this.pressed = false;
  }
  protected onKey(event: KeyboardEvent) {
    if (this.isDisabled() || event.ctrlKey || event.altKey || event.metaKey) return;
    if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
      event.preventDefault();
      this.root.setOpen(true);
      return;
    }
    // Typing a name chooses it without opening the list.
    const options = this.root.options().filter((option) => !option.disabled);
    const next = this.find(
      event.key,
      options,
      options.find((option) => option.value === this.root.value()),
      (option) => option.text,
    );
    if (next) this.root.value.set(next.value);
  }
}

/** The option list: a Material/Overlay menu as wide as the trigger, 4px below it: `<div *litePortal liteSelectContent>`. */
@Component({
  selector: "[liteSelectContent]",
  host: { role: "listbox", "data-slot": "select-content", "[class]": "classes()" },
  template: `<div role="presentation" class="flex flex-col gap-0.5"><ng-content /></div>`,
})
export class SelectContent extends MenuPanel {
  override readonly sideOffset = input<number, unknown>(4, { transform: Number });
  override readonly align = input<"start" | "center" | "end">("start");
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(menuPanel, "max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width) overflow-y-auto", this.userClass()),
  );
  protected override focusFirst() {
    const chosen = this.element.querySelector<HTMLElement>("[data-lite-menu-item][data-state=checked]");
    const first = this.element.querySelector<HTMLElement>("[data-lite-menu-item]:not([data-disabled])");
    (chosen ?? first ?? this.element).focus({ preventScroll: true });
    chosen?.scrollIntoView?.({ block: "nearest" });
  }
}

/** An option; the chosen one shows a check at the end. */
@Component({
  selector: "[liteSelectItem]",
  imports: [Icon],
  host: {
    role: "option",
    "data-slot": "select-item",
    "[attr.aria-selected]": "chosen()",
    "[attr.data-state]": "chosen() ? 'checked' : 'unchecked'",
    "[class]": "classes()",
  },
  template: `
    <span data-lite-select-text><ng-content /></span>
    @if (chosen()) {
      <span aria-hidden="true" class="absolute right-2 flex"><svg [liteIcon]="checkStrokeIcon" class="size-4"></svg></span>
    }
  `,
})
export class SelectItem extends MenuItem {
  readonly value = input.required<string>();
  private readonly select_ = inject(Select);
  protected readonly chosen = computed(() => this.select_.value() === this.value());
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "relative flex h-8 cursor-pointer items-center gap-2 rounded-sm pr-8 pl-2 text-small text-fg outline-none select-none data-[highlighted]:bg-muted",
      menuItemDisabled,
      this.userClass(),
    ),
  );
  protected readonly checkStrokeIcon = checkStrokeIcon;

  constructor() {
    super();
    this.select_.items.add(this);
    inject(DestroyRef).onDestroy(() => this.select_.items.delete(this));
  }
  text() {
    return this.element.querySelector("[data-lite-select-text]")?.textContent?.trim() ?? "";
  }
  protected override act() {
    this.select_.value.set(this.value());
  }
}

@Directive({ selector: "[liteSelectLabel]", host: { "[class]": "classes()" } })
export class SelectLabel {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(menuLabel, this.userClass()));
}

@Directive({ selector: "[liteSelectSeparator]", host: { "aria-hidden": "true", "[class]": "classes()" } })
export class SelectSeparator {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(menuSeparator, this.userClass()));
}
