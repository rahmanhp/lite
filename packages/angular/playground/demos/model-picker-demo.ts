import { Component, signal } from "@angular/core";
import { ModelPicker } from "@/components/ui/model-picker";
import { chatDemo as c } from "@/content/chat-demo";

@Component({
  selector: "app-model-picker-demo",
  imports: [ModelPicker],
  host: { class: "contents" },
  template: ` <button liteModelPicker [(value)]="model" [models]="[...c.models]"></button> `,
})
export class ModelPickerDemo {
  protected readonly model = signal<string>(c.models[0].id);
  protected readonly c = c;
}
