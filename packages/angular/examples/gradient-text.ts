import { Component } from "@angular/core";
import { GradientText } from "@/components/ui/gradient-text";

@Component({
  selector: "app-example",
  imports: [GradientText],
  template: `
    <h1 class="text-display">
      Design that feels
      <span liteGradientText>light</span>
    </h1>
  `,
})
export class Example {}
