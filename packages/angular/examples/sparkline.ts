import { Component } from "@angular/core";
import { Sparkline } from "@/components/ui/sparkline";

@Component({
  selector: "app-example",
  imports: [Sparkline],
  template: ` <span liteSparkline [data]="[12, 15, 13, 18, 22]" aria-label="Visitors, up 17% in 7 days"></span> `,
})
export class Example {}
