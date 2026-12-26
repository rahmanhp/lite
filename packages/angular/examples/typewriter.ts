import { Component } from "@angular/core";
import { Typewriter } from "@/components/ui/typewriter";

@Component({
  selector: "app-example",
  imports: [Typewriter],
  template: ` <h1>Lite is made for <span liteTypewriter [words]="['websites.', 'web apps.', 'dashboards.']"></span></h1> `,
})
export class Example {}
