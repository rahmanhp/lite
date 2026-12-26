import { Component } from "@angular/core";
import { BulletChart } from "@/components/ui/bullet-chart";

@Component({
  selector: "app-example",
  imports: [BulletChart],
  template: `
    <figure
      liteBulletChart
      title="Goals this quarter"
      [data]="[{ label: 'New customers', value: 270, target: 250, max: 300, ranges: [150, 225] }]"
    ></figure>
  `,
})
export class Example {}
