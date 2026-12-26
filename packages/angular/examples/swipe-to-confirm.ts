import { Component } from "@angular/core";
import { SwipeToConfirm } from "@/components/ui/swipe-to-confirm";

@Component({
  selector: "app-example",
  imports: [SwipeToConfirm],
  template: ` <div liteSwipeToConfirm label="Swipe to pay $24.00" [onConfirm]="() => pay(order)"></div> `,
})
export class Example {}
