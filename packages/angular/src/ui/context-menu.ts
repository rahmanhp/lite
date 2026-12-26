import { Directive, booleanAttribute, computed, inject, input, forwardRef } from "@angular/core";
import { cn } from "@/lib/cn";
import { Menu, MenuItem, MenuPanel } from "@/lib/menu";
import { Overlay, type Side } from "@/lib/overlay";
import { watch } from "@/lib/reactive";
import { menuItem, menuItemDanger, menuItemDisabled, menuLabel, menuPanel, menuSeparator, menuShortcut } from "./overlay-styles";

/** A menu where the pointer is. It has no element of its own: `<ng-container liteContextMenu>`. */
@Directive({
  selector: "[liteContextMenu]",
  providers: [
    { provide: Overlay, useExisting: forwardRef(() => ContextMenu) },
    { provide: Menu, useExisting: forwardRef(() => ContextMenu) },
  ],
})
export class ContextMenu extends Menu {
  override readonly name: string = "context-menu";
}

/** The area with a menu of its own. */
@Directive({
  selector: "[liteContextMenuTrigger]",
  host: {
    style: "-webkit-touch-callout: none",
    "[attr.data-state]": "root.state()",
    "(contextmenu)": "onMenu($event)",
    "(pointerdown)": "onPress($event)",
    "(pointermove)": "stop($event)",
    "(pointercancel)": "stop($event)",
    "(pointerup)": "stop($event)",
  },
})
export class ContextMenuTrigger {
  protected readonly root = inject(ContextMenu);
  readonly disabled = input(false, { transform: booleanAttribute });
  private timer?: ReturnType<typeof setTimeout>;

  private openAt({ clientX: x, clientY: y }: MouseEvent) {
    const box = { x, y, left: x, right: x, top: y, bottom: y, width: 0, height: 0 };
    this.root.anchor.set({ getBoundingClientRect: () => box });
    this.root.setOpen(true);
  }
  protected onMenu(event: MouseEvent) {
    if (this.disabled()) return;
    clearTimeout(this.timer);
    event.preventDefault();
    this.openAt(event);
  }
  /** A long press with a finger or a pen. */
  protected onPress(event: PointerEvent) {
    if (this.disabled() || event.pointerType === "mouse") return;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.openAt(event), 700);
  }
  protected stop(event: PointerEvent) {
    if (event.pointerType !== "mouse") clearTimeout(this.timer);
  }
  ngOnDestroy() {
    clearTimeout(this.timer);
  }
}

@Directive({ selector: "[liteContextMenuGroup]", host: { role: "group" } })
export class ContextMenuGroup {}

/** Figma `Web / Context Menu`: the Dropdown Menu panel, opened with right-click or a long press. */
@Directive({ selector: "[liteContextMenuContent]", host: { "data-slot": "context-menu-content", "[class]": "classes()" } })
export class ContextMenuContent extends MenuPanel {
  override readonly side = input<Side>("right");
  override readonly sideOffset = input<number, unknown>(2, { transform: Number });
  override readonly align = input<"start" | "center" | "end">("start");
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(menuPanel, "min-w-60", this.userClass()));

  constructor() {
    super();
    // Another right-click while it is open moves it.
    watch(this.root.anchor, () => this.replace());
  }
}

@Directive({ selector: "[liteContextMenuItem]", host: { "data-slot": "context-menu-item", "[class]": "classes()" } })
export class ContextMenuItem extends MenuItem {
  readonly tone = input<"default" | "danger">("default");
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(menuItem, menuItemDisabled, this.tone() === "danger" && menuItemDanger, this.userClass()));
}

@Directive({ selector: "[liteContextMenuLabel]", host: { "[class]": "classes()" } })
export class ContextMenuLabel {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(menuLabel, this.userClass()));
}

@Directive({
  selector: "[liteContextMenuSeparator]",
  host: { role: "separator", "aria-orientation": "horizontal", "[class]": "classes()" },
})
export class ContextMenuSeparator {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(menuSeparator, this.userClass()));
}

@Directive({ selector: "[liteContextMenuShortcut]", host: { "aria-hidden": "true", "[class]": "classes()" } })
export class ContextMenuShortcut {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(menuShortcut, this.userClass()));
}
