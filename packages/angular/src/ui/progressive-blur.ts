import { Component, computed, input, numberAttribute } from "@angular/core";
import { cn } from "@/lib/cn";
import { range } from "@/lib/reactive";

const SIDES = { top: "inset-x-0 top-0", bottom: "inset-x-0 bottom-0", left: "inset-y-0 left-0", right: "inset-y-0 right-0" };

const LAYERS = 5;

/** A blur that grows towards one edge, over a picture or a list that scrolls on. Its box needs `relative`. */
@Component({
  selector: "[liteProgressiveBlur]",
  host: {
    "aria-hidden": "true",
    "data-slot": "progressive-blur",
    "[class]": "classes()",
    "[style]": "{ width: across() ? size() : undefined, height: across() ? undefined : size(), ...style() }",
  },
  template: `
    @for (_ of range(LAYERS); track $index; let i = $index) {
      <span
        class="absolute inset-0"
        [style]="{
          backdropFilter: 'blur(' + strength() / 2 ** (LAYERS - 1 - i) + 'px)',
          WebkitBackdropFilter: 'blur(' + strength() / 2 ** (LAYERS - 1 - i) + 'px)',
          maskImage:
            'linear-gradient(to ' +
            side() +
            ', transparent ' +
            [(i * 100) / (LAYERS + 1), ((i + 2) * 100) / (LAYERS + 1)][0] +
            '%, #000 ' +
            [(i * 100) / (LAYERS + 1), ((i + 2) * 100) / (LAYERS + 1)][1] +
            '%)',
        }"
      ></span>
    }
  `,
})
export class ProgressiveBlur {
  readonly style = input<Record<string, string | number>>();
  /** The edge where the blur is strongest. */
  readonly side = input<keyof typeof SIDES>("bottom");
  /** How far it reaches in, as a CSS length. */
  readonly size = input("6rem");
  /** The strongest blur, in px. */
  readonly strength = input(16, { transform: numberAttribute });
  protected readonly across = computed(() => this.side() === "left" || this.side() === "right");
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("pointer-events-none absolute", SIDES[this.side()], this.userClass()));
  protected readonly LAYERS = LAYERS;
  protected readonly range = range;
}
