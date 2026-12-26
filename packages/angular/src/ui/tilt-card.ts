import { booleanAttribute, Component, input, numberAttribute } from "@angular/core";
import { cn } from "@/lib/cn";
import { passClass } from "@/lib/reactive";
import { isCalm } from "./effect-utils";

/** A card that leans towards the mouse, as if it had a depth. On touch screens and with reduced motion it lies flat. */
@Component({
  selector: "[liteTiltCard]",
  host: {
    "data-slot": "tilt-card",

    "(pointermove)": "onDivPointermove($event)",
    "(pointerleave)": "onDivPointerleave($event)",
  },
  template: `
    <div
      [class]="
        cn(
          'relative w-full overflow-hidden rounded-lg border border-line bg-bg text-fg shadow-sm transition-[transform,box-shadow] duration-(--duration-slow) ease-out transform-3d group-hover/tilt:shadow-lg',
          userClass()
        )
      "
      [style]="{ transform: 'rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg))' }"
    >
      <ng-content />
      @if (glare()) {
        <span
          aria-hidden="true"
          class="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-(--duration-slower) group-hover/tilt:opacity-100 motion-reduce:hidden pointer-coarse:hidden"
          [style]="{
            backgroundImage: 'radial-gradient(circle at var(--glare-x, 50%) var(--glare-y, 0%), rgb(255 255 255 / 0.22), transparent 55%)',
          }"
        ></span>
      }
    </div>
  `,
})
export class TiltCard {
  /** The steepest angle, in degrees. */
  readonly max = input(8, { transform: numberAttribute });
  /** A soft light that moves with the angle. */
  readonly glare = input(true, { transform: booleanAttribute });
  protected onDivPointermove(event: PointerEvent) {
    if (event.pointerType !== "mouse" || isCalm()) return;
    const box = (event.currentTarget as HTMLDivElement).getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    const { style } = event.currentTarget as HTMLDivElement;
    style.setProperty("--tilt-x", `${(-y * 2 * this.max()).toFixed(2)}deg`);
    style.setProperty("--tilt-y", `${(x * 2 * this.max()).toFixed(2)}deg`);
    style.setProperty("--glare-x", `${Math.round((x + 0.5) * 100)}%`);
    style.setProperty("--glare-y", `${Math.round((y + 0.5) * 100)}%`);
  }
  protected onDivPointerleave(event: PointerEvent) {
    for (const name of ["--tilt-x", "--tilt-y"]) (event.currentTarget as HTMLDivElement).style.removeProperty(name);
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly cn = cn;
  constructor() {
    passClass("group/tilt flex perspective-distant");
  }
}
