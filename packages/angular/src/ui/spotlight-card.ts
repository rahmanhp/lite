import { Component, computed, input, numberAttribute } from "@angular/core";
import { cn } from "@/lib/cn";

const LIGHT =
  "pointer-events-none absolute rounded-[inherit] opacity-0 transition-opacity duration-(--duration-slower) group-hover/spotlight:opacity-100 group-focus-within/spotlight:opacity-100";

const at = "var(--spot-x, 50%) var(--spot-y, 0%)";

/** A card with a soft light under the mouse, on its face and on its border. */
@Component({
  selector: "[liteSpotlightCard]",
  host: { "data-slot": "spotlight-card", "(pointermove)": "onDivPointermove($event)", "[class]": "classes()" },
  template: `
    <span
      aria-hidden="true"
      [class]="cn(LIGHT, 'inset-0 -z-10')"
      [style]="{
        backgroundImage:
          'radial-gradient(' + size() + 'px circle at ' + at + ', color-mix(in srgb, var(--color-link) 12%, transparent), transparent 70%)',
      }"
    ></span>
    <span
      aria-hidden="true"
      [class]="cn(LIGHT, '-inset-px p-px')"
      [style]="{
        backgroundImage: 'radial-gradient(' + size() * 0.7 + 'px circle at ' + at + ', var(--color-link), transparent 70%)',
        mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)',
      }"
    ></span>
    <ng-content />
  `,
})
export class SpotlightCard {
  /** How wide the light is, in px. */
  readonly size = input(360, { transform: numberAttribute });
  protected onDivPointermove(event: PointerEvent) {
    const card = event.currentTarget as HTMLDivElement;
    const box = card.getBoundingClientRect();
    card.style.setProperty("--spot-x", `${event.clientX - box.left}px`);
    card.style.setProperty("--spot-y", `${event.clientY - box.top}px`);
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("group/spotlight relative isolate flex flex-col gap-4 rounded-lg border border-line bg-bg p-5 text-fg", this.userClass()),
  );
  protected readonly cn = cn;
  protected readonly LIGHT = LIGHT;
  protected readonly at = at;
}
