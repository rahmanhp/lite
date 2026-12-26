import { Component } from "@angular/core";
import { WaterfallChart } from "@/components/ui/waterfall-chart";

@Component({
  selector: "app-example",
  imports: [WaterfallChart],
  template: `
    <figure
      liteWaterfallChart
      title="Cash this quarter"
      [data]="[
        { label: 'Start', value: 24000, total: true },
        { label: 'Sales', value: 18500 },
        { label: 'Pay', value: -11200 },
        { label: 'End', total: true },
      ]"
    ></figure>
  `,
})
export class Example {}
