import { Component } from "@angular/core";
import { SankeyChart } from "@/components/ui/sankey-chart";

@Component({
  selector: "app-example",
  imports: [SankeyChart],
  template: `
    <figure
      liteSankeyChart
      title="From visit to result"
      [links]="[
        { from: 'Search', to: 'Home', value: 420 },
        { from: 'Home', to: 'Sign-up', value: 240 },
        { from: 'Home', to: 'Left', value: 180 },
      ]"
    ></figure>
  `,
})
export class Example {}
