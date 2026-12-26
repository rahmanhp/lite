import { Component } from "@angular/core";
import { RadarChart } from "@/components/ui/radar-chart";

@Component({
  selector: "app-example",
  imports: [RadarChart],
  template: `
    <figure
      liteRadarChart
      title="Phone comparison"
      [max]="10"
      [series]="['Phone A', 'Phone B']"
      [data]="[
        { label: 'Camera', values: [9, 7] },
        { label: 'Battery', values: [6, 9] },
        { label: 'Screen', values: [8, 8] },
      ]"
    ></figure>
  `,
})
export class Example {}
