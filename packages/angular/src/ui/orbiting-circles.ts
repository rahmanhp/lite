import { NgTemplateOutlet } from "@angular/common";
import { booleanAttribute, Component, computed, input, numberAttribute, contentChildren } from "@angular/core";
import { cn } from "@/lib/cn";
import { type Content, Item, Render } from "@/lib/render";

/** One orbit. Its children, each marked with `*liteItem`, stand at the same distance from each other, stay upright and go round. */
@Component({
  selector: "[liteOrbitRing]",
  imports: [NgTemplateOutlet],
  host: {
    "data-slot": "orbit-ring",
    "[class]": "classes()",
    "[style]": "{ '--effect-duration': duration() + 's', '--orbit-radius': radius() + 'cqw', ...style() }",
  },
  template: `
    @if (line()) {
      <li
        aria-hidden="true"
        class="absolute rounded-full border border-line"
        [style]="{ width: radius() * 2 + 'cqw', height: radius() * 2 + 'cqw' }"
      ></li>
    }
    <!-- The same place as the start of the animation, for reduced motion. -->
    @for (turn of turns(); track $index) {
      @let from = turn.from;
      <li
        [class]="cn('absolute animate-orbit', reverse() && '[animation-direction:reverse]')"
        [style]="{ '--orbit-from': from, transform: 'rotate(' + from + ') translateX(var(--orbit-radius)) rotate(-' + from + ')' }"
      >
        <ng-container [ngTemplateOutlet]="turn.item.template" />
      </li>
    }
  `,
})
export class OrbitRing {
  readonly style = input<Record<string, string | number>>();
  /** From the middle to the ring, as a share of the width of the stage: up to 45. */
  readonly radius = input(40, { transform: numberAttribute });
  /** Seconds for one round. */
  readonly duration = input(24, { transform: numberAttribute });
  readonly reverse = input(false, { transform: booleanAttribute });
  /** Draws the ring. */
  readonly line = input(true, { transform: booleanAttribute });
  private readonly items = contentChildren(Item);
  protected readonly turns = computed(() =>
    this.items().map((item, i, all) => ({ item, from: `${Math.round((360 / all.length) * i)}deg` })),
  );
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("absolute inset-0 flex list-none items-center justify-center", this.userClass()));
  protected readonly cn = cn;
}

/** The square stage of the orbits. Put one or more OrbitRing in it. */
@Component({
  selector: "[liteOrbitingCircles]",
  imports: [Render],
  host: { "data-slot": "orbiting-circles", "[class]": "classes()" },
  template: `
    <ng-content />
    @if (center()) {
      <div class="relative">
        <ng-container *liteRender="center(); let text">{{ text }}</ng-container>
      </div>
    }
  `,
})
export class OrbitingCircles {
  /** What stands in the middle, such as a logo. */
  readonly center = input<Content>();
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("@container relative flex aspect-square w-full max-w-96 items-center justify-center", this.userClass()),
  );
}
