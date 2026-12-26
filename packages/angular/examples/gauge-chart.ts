import { Component } from "@angular/core";
import { GaugeChart } from "@/components/ui/gauge-chart";

@Component({
  selector: "app-example",
  imports: [GaugeChart],
  template: `
    <figure
      liteGaugeChart
      title="Page speed"
      [value]="84"
      [zones]="[
        { to: 50, tone: 'danger', label: 'Slow' },
        { to: 80, tone: 'warning', label: 'Fair' },
        { to: 100, tone: 'success', label: 'Good' },
      ]"
    ></figure>
  `,
})
export class Example {}
