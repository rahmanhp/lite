import { Component } from "@angular/core";
import { RippleButton } from "@/components/ui/ripple-button";

@Component({
  selector: "app-example",
  imports: [RippleButton],
  template: ` <button liteRippleButton (click)="order()">Order now</button> `,
})
export class Example {}
