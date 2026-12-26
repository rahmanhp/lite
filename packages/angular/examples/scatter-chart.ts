import { Component } from "@angular/core";
import { ScatterChart } from "@/components/ui/scatter-chart";

@Component({
  selector: "app-example",
  imports: [ScatterChart],
  template: `
    <figure
      liteScatterChart
      title="Price and rating"
      xLabel="Price"
      yLabel="Rating"
      [series]="[
        {
          name: 'Headphones',
          points: [
            { x: 39, y: 3.4 },
            { x: 89, y: 4.1 },
          ],
        },
      ]"
    ></figure>
  `,
})
export class Example {}
