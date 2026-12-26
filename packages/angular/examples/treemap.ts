import { Component } from "@angular/core";
import { Treemap } from "@/components/ui/treemap";

@Component({
  selector: "app-example",
  imports: [Treemap],
  template: `
    <figure
      liteTreemap
      title="Spending"
      [data]="[
        { label: 'Salaries', value: 48000 },
        { label: 'Hosting', value: 21000 },
      ]"
    ></figure>
  `,
})
export class Example {}
