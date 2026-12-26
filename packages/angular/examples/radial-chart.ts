import { Component } from "@angular/core";
import { RadialChart } from "@/components/ui/radial-chart";

@Component({
  selector: "app-example",
  imports: [RadialChart],
  template: `
    <figure
      liteRadialChart
      title="Storage"
      [data]="[
        { label: 'Photos', value: 82 },
        { label: 'Files', value: 56 },
      ]"
    ></figure>
  `,
})
export class Example {}
