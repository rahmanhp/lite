import { booleanAttribute, Component, computed, input, numberAttribute } from "@angular/core";
import { cn } from "@/lib/cn";
import { type Fade, fadeMask } from "./fade-mask";

const dots = (color: string, size: number) => `radial-gradient(circle, ${color} ${size / 2}px, transparent ${size / 2 + 0.5}px)`;

/** A field of dots behind something. Its box needs `relative`; give the content on top `relative` too. */
@Component({
  selector: "[liteDotPattern]",
  host: {
    "aria-hidden": "true",
    "data-slot": "dot-pattern",
    "[class]": "classes()",
    "[style]": "{ maskImage: fadeMask(fade()), ...style() }",
  },
  template: `
    <div class="absolute inset-0" [style]="{ ...place(), backgroundImage: dots('currentColor', size()) }"></div>
    @if (shine()) {
      <div
        class="absolute inset-0 animate-dots motion-reduce:hidden"
        [style]="{ ...place(), backgroundImage: dots('var(--color-link)', size()), maskImage: 'linear-gradient(100deg, transparent 35%, #000 50%, transparent 65%)', maskSize: '200% 100%', animationDuration: '5s', }"
      ></div>
    }
  `,
})
export class DotPattern {
  readonly style = input<Record<string, string | number>>();
  /** From one dot to the next, in px. */
  readonly gap = input(16, { transform: numberAttribute });
  /** How wide a dot is, in px. */
  readonly size = input(2, { transform: numberAttribute });
  readonly fade = input<Fade>("edges");
  /** A band of light that passes over the dots. */
  readonly shine = input(false, { transform: booleanAttribute });
  protected readonly place = computed(() => ({ backgroundSize: `${this.gap()}px ${this.gap()}px`, backgroundPosition: "center" }));
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("pointer-events-none absolute inset-0 text-line-strong", this.userClass()));
  protected readonly fadeMask = fadeMask;
  protected readonly dots = dots;
}
