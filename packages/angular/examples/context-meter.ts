import { Component } from "@angular/core";
import { ContextMeter } from "@/components/ui/context-meter";

@Component({
  selector: "app-example",
  imports: [ContextMeter],
  template: `
    <div liteContextMeter [used]="170_000" [total]="200_000"></div>
    <div liteContextMeter variant="bar" [used]="64_000" [total]="200_000"></div>
  `,
})
export class Example {}
