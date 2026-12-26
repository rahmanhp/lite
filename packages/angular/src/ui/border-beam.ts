import { booleanAttribute, Component, computed, input, numberAttribute } from "@angular/core";
import { cn } from "@/lib/cn";

/** Light that runs around the border of the box it is in. The box needs `relative` and its own rounded corners. */
@Component({
  selector: "[liteBorderBeam]",
  host: {
    "aria-hidden": "true",
    "data-slot": "border-beam",
    "[class]": "classes()",
    "[style]":
      "{ '--effect-duration': duration() + 's', animationDelay: (-offset()) + 's', animationDirection: reverse() ? 'reverse' : undefined, padding: width() + 'px', backgroundImage: 'conic-gradient(from var(--liteds-angle), transparent ' + start() + '%, currentColor ' + (reverse() ? start() + 2 : 98) + '%, transparent)', mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)', ...style(), }",
  },
  template: ``,
})
export class BorderBeam {
  readonly style = input<Record<string, string | number>>();
  /** Seconds for one round. */
  readonly duration = input(6, { transform: numberAttribute });
  /** How thick the light is, in px. */
  readonly width = input(1.5, { transform: numberAttribute });
  /** How much of the border it covers, from 0 to 1. */
  readonly length = input(0.25, { transform: numberAttribute });
  /** Seconds it is ahead, for a second beam in the same box. */
  readonly offset = input(0, { transform: numberAttribute });
  readonly reverse = input(false, { transform: booleanAttribute });
  protected readonly start = computed(() => Math.round((1 - this.length()) * 100));
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("pointer-events-none absolute -inset-px animate-border-beam rounded-[inherit] text-link", this.userClass()),
  );
}
