import { Component, DestroyRef, Directive, computed, inject, input, forwardRef } from "@angular/core";
import { cn } from "@/lib/cn";
import { Overlay, FloatingPanel, type Side, registerTrigger } from "@/lib/overlay";
import { hostElement } from "@/lib/reactive";

/** Shared by all tooltips: right after one closed, the next opens at once. */
let lastClosed = 0;
let current: Tooltip | undefined;

/** Wrap a section to give its tooltips another delay: `<ng-container liteTooltipProvider [delayDuration]="0">`. */
@Directive({ selector: "[liteTooltipProvider]" })
export class TooltipProvider {
  /** Milliseconds the pointer rests on the trigger before the tooltip opens. */
  readonly delayDuration = input(300);
}

@Directive({ selector: "[liteTooltip]", providers: [{ provide: Overlay, useExisting: forwardRef(() => Tooltip) }] })
export class Tooltip extends Overlay {
  override readonly name: string = "tooltip";
  readonly delayDuration = input<number>();
  private readonly provider = inject(TooltipProvider, { optional: true });
  private timer?: ReturnType<typeof setTimeout>;
  private instant = false;
  private wanted = false;
  private held = false;
  override readonly state = computed(() => (this.open() ? (this.instant ? "instant-open" : "delayed-open") : "closed"));

  constructor() {
    super();
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }
  show(now: boolean) {
    clearTimeout(this.timer);
    this.instant = now || Date.now() - lastClosed < 300;
    const open = () => {
      if (current !== this) current?.hide();
      current = this;
      this.wanted = true;
      this.setOpen(true);
    };
    if (this.instant) open();
    else this.timer = setTimeout(open, this.delayDuration() ?? this.provider?.delayDuration() ?? 300);
  }
  hide() {
    clearTimeout(this.timer);
    this.wanted = false;
    if (this.held) return;
    if (this.open()) lastClosed = Date.now();
    this.setOpen(false);
  }
  /** Keeps it open, whatever the pointer does, until `hold(false)`. */
  hold(held: boolean) {
    this.held = held;
    this.setOpen(held || this.wanted);
  }
}

@Directive({
  selector: "[liteTooltipTrigger]",
  host: {
    "[attr.aria-describedby]": "root.open() ? root.id : null",
    "[attr.data-state]": "root.state()",
    "(pointerenter)": "$event.pointerType === 'touch' ? null : root.show(false)",
    "(pointerleave)": "root.hide()",
    "(pointerdown)": "onPress()",
    "(click)": "root.hide()",
    "(focus)": "pressed ? null : root.show(true)",
    "(blur)": "root.hide()",
  },
})
export class TooltipTrigger {
  protected readonly root = inject(Tooltip);
  protected pressed = false;
  constructor() {
    registerTrigger(this.root, hostElement());
  }
  /** Focus that comes from a press does not open it. */
  protected onPress() {
    this.root.hide();
    this.pressed = true;
    setTimeout(() => (this.pressed = false));
  }
}

/** Figma `Web / Tooltip`: inverted (`fg` background, `bg` text), Caption Medium, radius md, with an arrow. */
@Component({
  selector: "[liteTooltipContent]",
  host: { role: "tooltip", "data-slot": "tooltip-content", "[class]": "classes()" },
  template: `
    <ng-content />
    <svg #arrow width="10" height="6" viewBox="0 0 30 10" preserveAspectRatio="none" class="absolute fill-fg">
      <polygon points="0,0 30,0 15,10" />
    </svg>
  `,
})
export class TooltipContent extends FloatingPanel {
  protected override takesFocus = false;
  protected override arrowSize = 6;
  override readonly side = input<Side>("top");
  override readonly sideOffset = input<number, unknown>(4, { transform: Number });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "z-50 rounded-md bg-fg px-2 py-1 text-caption font-medium text-bg data-[state=closed]:animate-fade-out data-[state=delayed-open]:animate-fade-in data-[state=instant-open]:animate-fade-in",
      this.userClass(),
    ),
  );

  protected override placed(side: Side, anchor: { x: number; y: number; width: number; height: number }, at: { x: number; y: number }) {
    const arrow = this.element.querySelector<SVGElement>(":scope > svg:last-of-type")!;
    const { offsetWidth, offsetHeight } = this.element;
    const middle = (value: number, size: number) => Math.max(6, Math.min(size - 16, value - 5));
    const x = middle(anchor.x + anchor.width / 2 - at.x, offsetWidth);
    const y = middle(anchor.y + anchor.height / 2 - at.y, offsetHeight) + 2;
    arrow.style.cssText = {
      top: `left:${x}px;top:100%`,
      bottom: `left:${x}px;bottom:100%;transform:rotate(180deg)`,
      left: `left:calc(100% - 2px);top:${y}px;transform:rotate(-90deg)`,
      right: `right:calc(100% - 2px);top:${y}px;transform:rotate(90deg)`,
    }[side];
  }
}
