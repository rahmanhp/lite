import { Component } from "@angular/core";
import { OrbitRing, OrbitingCircles } from "@/components/ui/orbiting-circles";
import { Icon } from "@/lib/icon";
import { Item } from "@/lib/render";

@Component({
  selector: "app-example",
  imports: [Icon, Item, OrbitRing, OrbitingCircles],
  template: `
    <div liteOrbitingCircles role="group" aria-label="What is in Lite" [center]="center">
      <ul liteOrbitRing [radius]="24" [duration]="16">
        @for (icon of near; track icon) {
          <svg *liteItem="icon" [liteIcon]="icon"></svg>
        }
      </ul>
      <ul liteOrbitRing [radius]="42" [duration]="30" reverse>
        @for (icon of far; track icon) {
          <svg *liteItem="icon" [liteIcon]="icon"></svg>
        }
      </ul>
    </div>
    <ng-template #center>…</ng-template>
  `,
})
export class Example {}
