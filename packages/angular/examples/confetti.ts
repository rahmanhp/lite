import { Component } from "@angular/core";
import { fireConfetti, ConfettiButton } from "@/components/ui/confetti";

@Component({
  selector: "app-example",
  imports: [ConfettiButton],
  template: ` <button liteConfettiButton (click)="finish()">Finish the project</button> `,
})
export class Example {
  protected async checkout() {
    await pay(order);
    fireConfetti({ count: 120, spread: 90 });
  }
}
