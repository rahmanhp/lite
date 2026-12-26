import { Component } from "@angular/core";
import { RollingNumber } from "@/components/ui/rolling-number";

@Component({
  selector: "app-example",
  imports: [RollingNumber],
  template: ` <span liteRollingNumber [value]="total" [format]="{ style: 'currency', currency: 'USD' }"></span> `,
})
export class Example {}
