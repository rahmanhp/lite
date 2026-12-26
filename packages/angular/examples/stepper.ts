import { Component } from "@angular/core";
import { Step, Stepper } from "@/components/ui/stepper";
import { Item } from "@/lib/render";

@Component({
  selector: "app-example",
  imports: [Item, Step, Stepper],
  template: `
    <ol liteStepper aria-label="Checkout steps">
      <li *liteItem="1" liteStep [index]="1" status="done" statusLabel="completed">Account</li>
      <li *liteItem="2" liteStep [index]="2" status="current">Shipping</li>
      <li *liteItem="3" liteStep [index]="3" status="upcoming">Payment</li>
    </ol>
  `,
})
export class Example {}
