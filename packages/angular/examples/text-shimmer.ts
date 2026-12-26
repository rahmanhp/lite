import { Component } from "@angular/core";
import { TextShimmer } from "@/components/ui/text-shimmer";

@Component({
  selector: "app-example",
  imports: [TextShimmer],
  template: ` <span liteTextShimmer role="status">Thinking about it</span> `,
})
export class Example {}
