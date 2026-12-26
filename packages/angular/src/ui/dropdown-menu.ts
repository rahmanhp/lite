import { Directive, computed, input, forwardRef } from "@angular/core";
import { cn } from "@/lib/cn";
import { Menu, MenuItem, MenuPanel, MenuTrigger } from "@/lib/menu";
import { Overlay } from "@/lib/overlay";
import { menuItem, menuItemDanger, menuItemDisabled, menuLabel, menuPanel, menuSeparator, menuShortcut } from "./overlay-styles";

/** A menu under a button. It has no element of its own: `<ng-container liteDropdownMenu>`. */
@Directive({
  selector: "[liteDropdownMenu]",
  providers: [
    { provide: Overlay, useExisting: forwardRef(() => DropdownMenu) },
    { provide: Menu, useExisting: forwardRef(() => DropdownMenu) },
  ],
})
export class DropdownMenu extends Menu {
  override readonly name: string = "dropdown-menu";
}

@Directive({
  selector: "[liteDropdownMenuTrigger]",
  host: { "(pointerdown)": "onPress($event)", "(click)": "onClick($event)", "(keydown)": "onKey($event)" },
})
export class DropdownMenuTrigger extends MenuTrigger {
  private pressed = false;

  protected onPress(event: PointerEvent) {
    // A mouse opens it on the way down, a finger when it lifts, so scrolling over it does nothing.
    if (event.button !== 0 || event.ctrlKey || event.pointerType === "touch" || this.isDisabled(event)) return;
    this.pressed = true;
    this.root.byKey.set(false);
    this.root.toggle();
    event.preventDefault();
  }
  protected onClick(event: MouseEvent) {
    if (this.pressed || this.isDisabled(event)) {
      this.pressed = false;
      return;
    }
    this.root.byKey.set(event.detail === 0);
    this.root.toggle();
  }
  protected onKey(event: KeyboardEvent) {
    if (event.key !== "ArrowDown" || this.isDisabled(event)) return;
    event.preventDefault();
    this.root.byKey.set(true);
    this.root.setOpen(true);
  }
  private isDisabled(event: Event) {
    return (event.currentTarget as Element).matches(":disabled,[aria-disabled=true]");
  }
}

@Directive({ selector: "[liteDropdownMenuGroup]", host: { role: "group" } })
export class DropdownMenuGroup {}

/** Figma `Web / Dropdown Menu`: Material/Overlay panel of `Web / Menu Item` rows: `<div *litePortal liteDropdownMenuContent>`. */
@Directive({ selector: "[liteDropdownMenuContent]", host: { "data-slot": "dropdown-menu-content", "[class]": "classes()" } })
export class DropdownMenuContent extends MenuPanel {
  override readonly sideOffset = input<number, unknown>(4, { transform: Number });
  override readonly align = input<"start" | "center" | "end">("start");
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(menuPanel, this.userClass()));
}

/** The behavior of the panel, without its looks. */
@Directive({ selector: "[liteDropdownMenuPanel]" })
export class DropdownMenuPanel extends MenuPanel {}

/** The behavior of a row, without its looks. */
@Directive({ selector: "[liteDropdownMenuRow]" })
export class DropdownMenuRow extends MenuItem {}

@Directive({ selector: "[liteDropdownMenuItem]", host: { "data-slot": "dropdown-menu-item", "[class]": "classes()" } })
export class DropdownMenuItem extends MenuItem {
  readonly tone = input<"default" | "danger">("default");
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(menuItem, menuItemDisabled, this.tone() === "danger" && menuItemDanger, this.userClass()));
}

@Directive({ selector: "[liteDropdownMenuLabel]", host: { "[class]": "classes()" } })
export class DropdownMenuLabel {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(menuLabel, this.userClass()));
}

@Directive({
  selector: "[liteDropdownMenuSeparator]",
  host: { role: "separator", "aria-orientation": "horizontal", "[class]": "classes()" },
})
export class DropdownMenuSeparator {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(menuSeparator, this.userClass()));
}

@Directive({ selector: "[liteDropdownMenuShortcut]", host: { "aria-hidden": "true", "[class]": "classes()" } })
export class DropdownMenuShortcut {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(menuShortcut, this.userClass()));
}
