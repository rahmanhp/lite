import { afterRenderEffect, booleanAttribute, Component, computed, input, numberAttribute, signal } from "@angular/core";
import { cn } from "@/lib/cn";

/** An element on the page, from a template ref. `null` until it is there. */
type Place = HTMLElement | null;

const light = "animate-beam fill-none [animation-fill-mode:backwards]";

/** A line between two things on the page, with light that runs along it. It follows them when the page changes size. */
@Component({
  selector: "svg[liteAnimatedBeam]",
  host: {
    "aria-hidden": "true",
    "data-slot": "animated-beam",
    "[class]": "classes()",
    "[style]": "{ '--effect-duration': duration() + 's', ...style() }",
  },
  template: `
    @if (line()) {
      <svg:path [attr.d]="line()" [attr.stroke-width]="1.5" class="fill-none stroke-line"></svg:path>
      <!-- A long soft tail and a short bright head. Outside its trip the light stands before the start of the line. -->
      <svg:path
        [attr.d]="line()"
        pathLength="1"
        stroke-width="2"
        stroke-dasharray="0.3 2"
        [attr.stroke-dashoffset]="0.3"
        stroke="currentColor"
        [attr.opacity]="0.35"
        [class]="light"
        [style]="move()"
      ></svg:path>
      <svg:path
        [attr.d]="line()"
        pathLength="1"
        stroke-width="2"
        stroke-dasharray="0 0.1 0.12 2"
        [attr.stroke-dashoffset]="0.3"
        stroke="currentColor"
        [class]="light"
        [style]="move()"
      ></svg:path>
    }
  `,
})
export class AnimatedBeam {
  readonly style = input<Record<string, string | number>>();
  /** The box around both ends. It needs `relative`. */
  readonly container = input.required<Place>();
  readonly from = input.required<Place>();
  readonly to = input.required<Place>();
  /** How far the line bends, in px. Negative bends it down. */
  readonly curve = input(0, { transform: numberAttribute });
  /** Seconds for one trip of the light. */
  readonly duration = input(3, { transform: numberAttribute });
  /** Seconds before the first trip. */
  readonly delay = input(0, { transform: numberAttribute });
  /** The light goes from `to` back to `from`. */
  readonly reverse = input(false, { transform: booleanAttribute });
  protected readonly line = signal("");
  protected readonly move = computed(() => ({
    animationDelay: `${this.delay()}s`,
    animationDirection: this.reverse() ? "reverse" : undefined,
  }));
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("pointer-events-none absolute inset-0 size-full overflow-visible text-link", this.userClass()),
  );
  protected readonly light = light;
  constructor() {
    afterRenderEffect((onCleanup) => {
      const box = this.container();
      const [a, b, bend] = [this.from(), this.to(), this.curve()];
      if (!box || !a || !b) return;
      const measure = () => {
        const base = box.getBoundingClientRect();
        const center = (element: HTMLElement) => {
          const r = element.getBoundingClientRect();
          return [r.left - base.left - box.clientLeft + r.width / 2, r.top - base.top - box.clientTop + r.height / 2].map(
            (n) => Math.round(n * 10) / 10,
          );
        };
        const [[x1, y1], [x2, y2]] = [center(a), center(b)];
        this.line.set(`M ${x1},${y1} Q ${(x1 + x2) / 2},${(y1 + y2) / 2 - bend} ${x2},${y2}`);
      };
      const frame = requestAnimationFrame(measure);
      const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
      for (const element of [box, a, b]) observer?.observe(element);
      onCleanup(() => {
        cancelAnimationFrame(frame);
        observer?.disconnect();
      });
    });
  }
}
