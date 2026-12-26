import { booleanAttribute, Component, input } from "@angular/core";
import { Globe } from "@/components/ui/globe";
import { effectsDemo as c } from "@/content/effects-demo";
import { MARKERS, ARCS } from "./shared";

@Component({
  selector: "app-globe-demo",
  imports: [Globe],
  host: { class: "contents" },
  template: `
    <div
      liteGlobe
      [aria-label]="c.globe"
      [markers]="MARKERS"
      [arcs]="still() ? [] : ARCS"
      [speed]="still() ? 0 : 1"
      [class]="still() ? 'max-w-60' : 'max-w-100'"
    ></div>
  `,
})
export class GlobeDemo {
  readonly still = input(false, { transform: booleanAttribute });
  protected readonly c = c;
  protected readonly MARKERS = MARKERS;
  protected readonly ARCS = ARCS;
}
