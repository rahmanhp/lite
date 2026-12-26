import { afterRenderEffect, Component, input, numberAttribute } from "@angular/core";
import { hostElement } from "@/lib/reactive";
import { Button } from "./button";
import { isCalm } from "./effect-utils";

/** A button that leans towards the mouse when it comes near, and springs back. It stays put for touch and keyboard. */
@Component({
  selector: "[liteMagneticButton]",
  host: { "data-slot": "magnetic-button" },
  template: `<ng-content />`,
})
export class MagneticButton extends Button {
  protected override readonly more = "transition-[translate,background-color] duration-(--duration-spring-snappy) ease-spring-snappy";
  /** How near the mouse has to be, in px from the edge. */
  readonly reach = input(48, { transform: numberAttribute });
  /** How much of the way it follows, from 0 to 1. */
  readonly strength = input(0.3, { transform: numberAttribute });
  private readonly ref = hostElement<HTMLButtonElement>();
  constructor() {
    super();
    afterRenderEffect((onCleanup) => {
      const onMove = (event: PointerEvent) => {
        const button = this.ref;
        if (!button || event.pointerType !== "mouse") return;
        // Its own place on the page, without the step it already took.
        const [dx, dy] = (button.style.translate || "0px 0px").split(" ").map(parseFloat);
        const box = button.getBoundingClientRect();
        const x = event.clientX - (box.left - (dx || 0) + box.width / 2);
        const y = event.clientY - (box.top - (dy || 0) + box.height / 2);
        const near =
          Math.abs(x) < box.width / 2 + this.reach() && Math.abs(y) < box.height / 2 + this.reach() && !button.disabled && !isCalm();
        const next = near ? `${(x * this.strength()).toFixed(1)}px ${(y * this.strength()).toFixed(1)}px` : "";
        if (button.style.translate !== next) button.style.translate = next;
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      onCleanup(() => window.removeEventListener("pointermove", onMove));
    });
  }
}
