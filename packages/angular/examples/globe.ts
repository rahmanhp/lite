import { Component } from "@angular/core";
import { Globe } from "@/components/ui/globe";

@Component({
  selector: "app-example",
  imports: [Globe],
  template: `
    <div
      liteGlobe
      aria-label="Offices in Jakarta and Berlin"
      [markers]="[{ location: [-6.2, 106.8], size: 0.07 }, { location: [52.5, 13.4] }]"
      [arcs]="[{ from: [-6.2, 106.8], to: [52.5, 13.4] }]"
    ></div>
  `,
})
export class Example {}
