import { Component } from "@angular/core";
import { BarChart } from "@/components/ui/bar-chart";

@Component({
  selector: "app-example",
  imports: [BarChart],
  template: `
    <figure
      liteBarChart
      layout="stacked"
      title="Revenue by plan"
      [format]="{ style: 'currency', currency: 'USD' }"
      [series]="['Starter', 'Team']"
      [data]="[
        { label: 'Jan', values: [2400, 4100] },
        { label: 'Feb', values: [2600, 4600] },
      ]"
    ></figure>
  `,
})
export class Example {}
