import { Component } from "@angular/core";
import { Heatmap } from "@/components/ui/heatmap";

@Component({
  selector: "app-example",
  imports: [Heatmap],
  template: `
    <figure
      liteHeatmap
      title="Busy hours"
      [columns]="['9', '10', '11']"
      [rows]="[
        { label: 'Mon', values: [12, 24, 38] },
        { label: 'Tue', values: [14, 28, 42] },
      ]"
    ></figure>
  `,
})
export class Example {}
