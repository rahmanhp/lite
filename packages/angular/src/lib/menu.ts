import { DestroyRef, Directive, booleanAttribute, computed, inject, input, model, output, signal } from "@angular/core";
import { Overlay, FloatingPanel, registerTrigger } from "./overlay";
import { hostElement } from "./reactive";

/** The behavior of Dropdown Menu and Context Menu: arrow keys, typing a name, Enter, Escape. */

@Directive()
export abstract class Menu extends Overlay {
  /** Keeps the page behind it still while it is open. */
  readonly modal = input(true, { transform: booleanAttribute });
  /** Opened with a key: the first item is highlighted. */
  readonly byKey = signal(false);
}

/** Finds rows by the letters somebody types, quickly after one another. */
export function typeahead() {
  let typed = "";
  let timer: ReturnType<typeof setTimeout> | undefined;
  inject(DestroyRef).onDestroy(() => clearTimeout(timer));
  return <T>(key: string, items: T[], current: T | undefined, text: (item: T) => string): T | undefined => {
    if (key.length !== 1 || (key === " " && !typed)) return undefined;
    clearTimeout(timer);
    timer = setTimeout(() => (typed = ""), 1000);
    typed += key.toLowerCase();
    // The same letter again goes to the next row with it.
    const search = [...typed].every((letter) => letter === typed[0]) ? typed[0] : typed;
    const from = Math.max(0, current === undefined ? 0 : items.indexOf(current) + (search.length === 1 ? 1 : 0));
    return [...items.slice(from), ...items.slice(0, from)].find((item) => text(item).trim().toLowerCase().startsWith(search));
  };
}

@Directive({
  host: {
    type: "button",
    "aria-haspopup": "menu",
    "[attr.aria-expanded]": "root.open()",
    "[attr.aria-controls]": "root.open() ? root.id : null",
    "[attr.data-state]": "root.state()",
  },
})
export abstract class MenuTrigger {
  protected readonly root = inject(Menu);
  constructor() {
    registerTrigger(this.root, hostElement());
  }
}

@Directive({
  host: {
    role: "menu",
    tabindex: "-1",
    "aria-orientation": "vertical",
    "[attr.aria-labelledby]": "label() ? null : root.trigger()?.id || null",
    "[attr.aria-label]": "label()",
    "(keydown)": "onKey($event)",
    "(pointerleave)": "element.focus({ preventScroll: true })",
  },
})
export abstract class MenuPanel extends FloatingPanel {
  protected override readonly root = inject(Menu);
  protected override isModal = () => this.root.modal();
  readonly label = input<string>(undefined, { alias: "aria-label" });
  /** Arrow keys go around at the ends. */
  readonly loop = input(false, { transform: booleanAttribute });
  private readonly find = typeahead();

  private rows() {
    return [...this.element.querySelectorAll<HTMLElement>("[data-lite-menu-item]:not([data-disabled])")];
  }
  protected override focusFirst() {
    ((this.root.byKey() && this.rows()[0]) || this.element).focus({ preventScroll: true });
  }
  protected onKey(event: KeyboardEvent) {
    const rows = this.rows();
    const at = rows.indexOf(this.element.ownerDocument.activeElement as HTMLElement);
    const go = (index: number) => {
      event.preventDefault();
      const next = this.loop() ? (index + rows.length) % rows.length : Math.max(0, Math.min(rows.length - 1, index));
      rows[next]?.focus();
    };
    if (event.key === "ArrowDown") go(at + 1);
    else if (event.key === "ArrowUp") go(at < 0 ? rows.length - 1 : at - 1);
    else if (event.key === "Home" || event.key === "PageUp") go(0);
    else if (event.key === "End" || event.key === "PageDown") go(rows.length - 1);
    else if (event.key === "Tab") event.preventDefault();
    else if (!event.ctrlKey && !event.metaKey && !event.altKey) {
      this.find(event.key, rows, rows[at], (row) => row.dataset["text"] ?? row.textContent ?? "")?.focus();
    }
  }
}

@Directive({
  host: {
    role: "menuitem",
    tabindex: "-1",
    "data-lite-menu-item": "",
    "[attr.aria-disabled]": "disabled() || null",
    "[attr.data-disabled]": "disabled() ? '' : null",
    "[attr.data-highlighted]": "active() ? '' : null",
    "[attr.data-text]": "textValue()",
    "(focus)": "active.set(true)",
    "(blur)": "active.set(false)",
    "(pointermove)": "onMove($event)",
    "(click)": "choose()",
    "(keydown)": "onEnter($event)",
  },
})
export abstract class MenuItem {
  protected readonly root = inject(Menu);
  protected readonly element = hostElement();
  protected readonly active = signal(false);
  readonly disabled = input(false, { transform: booleanAttribute });
  /** What typing a name looks for, when it is not the text of the row. */
  readonly textValue = input<string>();
  /** Chosen with a click, Enter or Space. Call `preventDefault()` to keep the menu open. */
  readonly select = output<Event>();

  protected onMove(event: PointerEvent) {
    if (event.pointerType === "mouse" && !this.disabled()) this.element.focus({ preventScroll: true });
  }
  protected onEnter(event: KeyboardEvent) {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    this.element.click();
  }
  protected choose() {
    if (this.disabled()) return;
    const event = new Event("select", { cancelable: true });
    this.act();
    this.select.emit(event);
    if (!event.defaultPrevented) this.root.setOpen(false);
  }
  protected act() {}
}

/** A row that can be on or off: `<div liteMenuCheckboxItem [(checked)]="grid">`. */
@Directive({
  selector: "[liteMenuCheckboxItem]",
  host: { role: "menuitemcheckbox", "[attr.aria-checked]": "checked()", "[attr.data-state]": "checked() ? 'checked' : 'unchecked'" },
})
export class MenuCheckboxItem extends MenuItem {
  readonly checked = model(false);
  protected override act() {
    this.checked.set(!this.checked());
  }
}

/** Rows of which one is on: `<div liteMenuRadioGroup [(value)]="sort">`. */
@Directive({ selector: "[liteMenuRadioGroup]", host: { role: "group" } })
export class MenuRadioGroup {
  readonly value = model<string>();
}

@Directive({
  selector: "[liteMenuRadioItem]",
  host: { role: "menuitemradio", "[attr.aria-checked]": "checked()", "[attr.data-state]": "checked() ? 'checked' : 'unchecked'" },
})
export class MenuRadioItem extends MenuItem {
  readonly value = input.required<string>();
  private readonly group = inject(MenuRadioGroup);
  readonly checked = computed(() => this.group.value() === this.value());
  protected override act() {
    this.group.value.set(this.value());
  }
}
