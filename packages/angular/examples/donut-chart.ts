import { Component } from "@angular/core";
import { DonutChart } from "@/components/ui/donut-chart";

@Component({
  selector: "app-example",
  imports: [DonutChart],
  template: `
    <figure
      liteDonutChart
      title="Traffic sources"
      centerLabel="Visits"
      [data]="[
        { label: 'Search', value: 4820 },
        { label: 'Direct', value: 2640 },
      ]"
    ></figure>
  `,
})
export class Example {}
