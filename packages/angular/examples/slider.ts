import { Component } from "@angular/core";
import { Slider } from "@/components/ui/slider";

@Component({
  selector: "app-example",
  imports: [Slider],
  template: ` <span liteSlider [value]="[20, 80]" [thumbLabels]="['Minimum price', 'Maximum price']"></span> `,
})
export class Example {}
