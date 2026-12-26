import { Component } from "@angular/core";
import { NumberInput } from "@/components/ui/number-input";

@Component({
  selector: "app-example",
  imports: [NumberInput],
  template: ` <div liteNumberInput [(value)]="guests" aria-label="Guests" [min]="1" [max]="12"></div> `,
})
export class Example {}
