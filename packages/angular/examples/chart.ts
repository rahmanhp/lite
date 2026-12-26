import { Component } from "@angular/core";
import { Chart } from "@/components/ui/chart";

@Component({
  selector: "app-example",
  imports: [Chart],
  template: `
    <figure
      liteChart
      type="bar"
      title="Visitors"
      series="This year"
      [data]="[
        { label: 'Jan', value: 42 },
        { label: 'Feb', value: 58 },
      ]"
    ></figure>
  `,
})
export class Example {}
