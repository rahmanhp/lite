import { Component } from "@angular/core";
import { RouterLink } from "@angular/router";
import { Link } from "@/components/ui/link";

@Component({
  selector: "app-example",
  imports: [Link, RouterLink],
  template: ` <a liteLink routerLink="/pricing">Pricing guide</a> `,
})
export class Example {}
