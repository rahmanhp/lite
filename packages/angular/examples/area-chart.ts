import { Component } from "@angular/core";
import { AreaChart } from "@/components/ui/area-chart";

@Component({
  selector: "app-example",
  imports: [AreaChart],
  template: `
    <figure
      liteAreaChart
      title="Visitors"
      [series]="['This year', 'Last year']"
      [data]="[
        { label: 'Jan', values: [4200, 3100] },
        { label: 'Feb', values: [5100, 3600] },
      ]"
    ></figure>
  `,
})
export class Example {}
