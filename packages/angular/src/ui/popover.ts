import { Component, Directive, booleanAttribute, computed, inject, input, forwardRef } from "@angular/core";
import { cn } from "@/lib/cn";
import { Overlay, FloatingPanel, type Side, registerTrigger } from "@/lib/overlay";
import { hostElement } from "@/lib/reactive";
import { floatingPanel } from "./overlay-styles";

/** A panel next to its trigger. It has no element of its own: `<ng-container litePopover>`. */
@Directive({ selector: "[litePopover]", providers: [{ provide: Overlay, useExisting: forwardRef(() => Popover) }] })
export class Popover extends Overlay {
  override readonly name: string = "popover";
  /** Keeps focus in the panel and the page behind it still. */
  readonly modal = input(false, { transform: booleanAttribute });
}

@Directive({
  selector: "[litePopoverTrigger]",
  host: {
    type: "button",
    "aria-haspopup": "dialog",
    "[attr.aria-expanded]": "root.open()",
    "[attr.aria-controls]": "root.open() ? root.id : null",
    "[attr.data-state]": "root.state()",
    "(click)": "root.toggle()",
  },
})
export class PopoverTrigger {
  protected readonly root = inject(Popover);
  constructor() {
    registerTrigger(this.root, hostElement());
  }
}

/** The element the panel opens next to, when it is not the trigger. */
@Directive({ selector: "[litePopoverAnchor]" })
export class PopoverAnchor {
  constructor() {
    inject(Popover).anchor.set(hostElement());
  }
}

@Directive({ selector: "[litePopoverClose]", host: { type: "button", "(click)": "root.setOpen(false)" } })
export class PopoverClose {
  protected readonly root = inject(Popover);
}

/** The behavior of the panel, without its looks: `<div *litePortal litePopoverPanel>`. */
@Directive({ selector: "[litePopoverPanel]", host: { role: "dialog", tabindex: "-1" } })
export class PopoverPanel extends FloatingPanel {
  protected override readonly root = inject(Popover);
  protected override isModal = () => this.root.modal();
  private arrow?: PopoverArrow;
  addArrow(arrow: PopoverArrow) {
    this.arrow = arrow;
    this.arrowSize = arrow.size;
  }
  protected override placed(side: Side, anchor: { x: number; y: number; width: number; height: number }, at: { x: number; y: number }) {
    this.arrow?.point(side, anchor.x + anchor.width / 2 - at.x, anchor.y + anchor.height / 2 - at.y);
  }
}

/** The small triangle at the edge of the panel, on an `<svg>`. */
@Component({
  selector: "svg[litePopoverArrow]",
  host: { width: "10", height: "5", viewBox: "0 0 30 10", preserveAspectRatio: "none", style: "position:absolute;display:block" },
  template: `<svg:polygon points="0,0 30,0 15,10" />`,
})
export class PopoverArrow {
  readonly size = 5;
  private readonly element = hostElement<SVGElement>();
  constructor() {
    inject(PopoverPanel).addArrow(this);
  }
  point(side: Side, x: number, y: number) {
    const upright = side === "top" || side === "bottom";
    const width = this.element.clientWidth || 10;
    const height = this.element.clientHeight || 5;
    const { offsetWidth, offsetHeight } = this.element.parentElement!;
    const limit = (value: number, size: number) => Math.max(8, Math.min(size - 8 - width, value - width / 2));
    const turn = { top: "", bottom: "rotate(180deg)", left: "rotate(-90deg)", right: "rotate(90deg)" }[side];
    Object.assign(this.element.style, {
      left: upright
        ? `${limit(x, offsetWidth)}px`
        : side === "left"
          ? `${offsetWidth - (width - height) / 2}px`
          : `${-height - (width - height) / 2}px`,
      top: upright ? (side === "top" ? `${offsetHeight}px` : `${-height}px`) : `${limit(y, offsetHeight) + (width - height) / 2}px`,
      transform: turn,
    });
  }
}

/** Figma `Web / Popover`: a Material/Overlay panel 8px from its trigger, padding 16, gap 12. */
@Directive({ selector: "[litePopoverContent]", host: { "data-slot": "popover-content", "[class]": "classes()" } })
export class PopoverContent extends PopoverPanel {
  override readonly sideOffset = input<number, unknown>(8, { transform: Number });
  override readonly align = input<"start" | "center" | "end">("start");
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(floatingPanel, "flex w-65 flex-col gap-3 p-4", this.userClass()));
}
