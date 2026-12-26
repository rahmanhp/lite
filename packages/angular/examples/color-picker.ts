import { Component } from "@angular/core";
import { ColorPicker } from "@/components/ui/color-picker";

@Component({
  selector: "app-example",
  imports: [ColorPicker],
  template: ` <button liteColorPicker [(value)]="color" aria-label="Brand color" [presets]="['#1955ff', '#00843b']"></button> `,
})
export class Example {}
