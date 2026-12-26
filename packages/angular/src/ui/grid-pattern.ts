import { booleanAttribute, Component, computed, input, numberAttribute } from "@angular/core";
import { cn } from "@/lib/cn";
import { uid } from "@/lib/reactive";
import { type Fade, fadeMask } from "./fade-mask";

/** A grid of thin lines behind something. Its box needs `relative`; give the content on top `relative` too. */
@Component({
  selector: "[liteGridPattern]",
  host: {
    "aria-hidden": "true",
    "data-slot": "grid-pattern",
    "[class]": "classes()",
    "[style]": "{ maskImage: fadeMask(fade()), ...style() }",
  },
  template: `
    <svg:defs>
      <svg:pattern
        [attr.id]="id"
        [attr.width]="size()"
        [attr.height]="size()"
        patternUnits="userSpaceOnUse"
        [attr.x]="-0.5"
        [attr.y]="-0.5"
      >
        <svg:path
          [attr.d]="'M.5 ' + size() + 'V.5H' + size()"
          fill="none"
          [attr.stroke-dasharray]="dashed() ? '4 4' : undefined"
        ></svg:path>
      </svg:pattern>
    </svg:defs>
    <svg:rect width="100%" height="100%" stroke-width="0" [attr.fill]="'url(#' + id + ')'"></svg:rect>
    @for (item of squares(); track item[0] + "-" + item[1]; let i = $index) {
      @let column = item[0]; @let row = item[1];
      <svg:rect
        [attr.x]="column * size() + 0.5"
        [attr.y]="row * size() + 0.5"
        [attr.width]="size() - 1"
        [attr.height]="size() - 1"
        stroke-width="0"
        [class]="cn('fill-link/12', pulse() && 'animate-pulse')"
        [style]="pulse() ? { animationDuration: '4s', animationDelay: -((i * 1.3) % 4) + 's' } : undefined"
      ></svg:rect>
    }
  `,
})
export class GridPattern {
  readonly style = input<Record<string, string | number>>();
  /** The side of a square, in px. */
  readonly size = input(40, { transform: numberAttribute });
  /** Broken lines. */
  readonly dashed = input(false, { transform: booleanAttribute });
  /** Squares to fill, as [column, row] from the top left. */
  readonly squares = input<readonly (readonly [number, number])[]>([]);
  /** Lets the filled squares come and go, one after the other. */
  readonly pulse = input(false, { transform: booleanAttribute });
  readonly fade = input<Fade>("edges");
  protected readonly id = uid();
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("pointer-events-none absolute inset-0 size-full stroke-line", this.userClass()));
  protected readonly fadeMask = fadeMask;
  protected readonly cn = cn;
}
