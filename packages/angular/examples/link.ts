import { Component } from "@angular/core";
import { Link } from "@/components/ui/link";

@Component({
  selector: "app-example",
  imports: [Link],
  template: ` <a liteLink routerLink="/pricing">Pricing guide</a> `,
})
export class Example {}
