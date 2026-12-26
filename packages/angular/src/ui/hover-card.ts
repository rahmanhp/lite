import { DestroyRef, Directive, computed, inject, input, forwardRef } from "@angular/core";
import { cn } from "@/lib/cn";
import { Overlay, FloatingPanel, registerTrigger } from "@/lib/overlay";
import { hostElement } from "@/lib/reactive";

/** Opens when the pointer rests on its trigger. It has no element of its own: `<ng-container liteHoverCard>`. */
@Directive({ selector: "[liteHoverCard]", providers: [{ provide: Overlay, useExisting: forwardRef(() => HoverCard) }] })
export class HoverCard extends Overlay {
  override readonly name: string = "hover-card";
  /** Milliseconds before it opens and closes. */
  readonly openDelay = input(700);
  readonly closeDelay = input(300);
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    super();
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }
  wait(open: boolean) {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.setOpen(open), open ? this.openDelay() : this.closeDelay());
  }
}

@Directive({
  selector: "[liteHoverCardTrigger]",
  host: {
    "[attr.data-state]": "root.state()",
    "(pointerenter)": "$event.pointerType === 'touch' ? null : root.wait(true)",
    "(pointerleave)": "$event.pointerType === 'touch' ? null : root.wait(false)",
    "(focus)": "root.wait(true)",
    "(blur)": "root.wait(false)",
  },
})
export class HoverCardTrigger {
  protected readonly root = inject(HoverCard);
  constructor() {
    registerTrigger(this.root, hostElement());
  }
}

/** Figma `Web / Hover Card`: a 300px `bg` card with `line` border and Elevation/md; extra detail, never essential. */
@Directive({
  selector: "[liteHoverCardContent]",
  host: {
    "data-slot": "hover-card-content",
    "[class]": "classes()",
    "(pointerenter)": "root.wait(true)",
    "(pointerleave)": "root.wait(false)",
  },
})
export class HoverCardContent extends FloatingPanel {
  protected override readonly root = inject(HoverCard);
  protected override takesFocus = false;
  override readonly sideOffset = input<number, unknown>(8, { transform: Number });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "z-50 flex w-75 flex-col gap-3 rounded-lg border border-line bg-bg p-4 text-fg shadow-md outline-none data-[state=open]:animate-pop-in data-[state=closed]:animate-pop-out",
      this.userClass(),
    ),
  );
}
