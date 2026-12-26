import { Component } from "@angular/core";
import { ModelPicker } from "@/components/ui/model-picker";

const models = [
  { id: "pro", name: "Lite Pro", description: "Best for long and hard tasks" },
  { id: "fast", name: "Lite Fast", description: "Quick answers for everyday work" },
];

@Component({
  selector: "app-example",
  imports: [ModelPicker],
  template: ` <button liteModelPicker [(value)]="model" [models]="models"></button> `,
})
export class Example {
  protected readonly models = models;
}
