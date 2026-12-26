import { Component } from "@angular/core";
import { Plan } from "@/components/ui/plan";

@Component({
  selector: "app-example",
  imports: [Plan],
  template: `
    <section
      litePlan
      title="Add a dark theme"
      [steps]="[{ id: 'tokens', title: 'Add dark values to the color tokens', details: 'tokens/color.json' }]"
      [onStart]="start"
      [onEdit]="edit"
    ></section>
  `,
})
export class Example {}
