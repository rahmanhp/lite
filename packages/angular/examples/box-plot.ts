import { Component } from "@angular/core";
import { BoxPlot } from "@/components/ui/box-plot";

@Component({
  selector: "app-example",
  imports: [BoxPlot],
  template: `
    <figure
      liteBoxPlot
      title="Delivery time"
      [data]="[{ label: 'North', min: 1, q1: 2, median: 3, q3: 4, max: 6, outliers: [9] }]"
    ></figure>
  `,
})
export class Example {}
