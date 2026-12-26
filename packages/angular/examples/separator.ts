import { Component } from "@angular/core";
import { Separator, SeparatorLabel } from "@/components/ui/separator";

@Component({
  selector: "app-example",
  imports: [Separator, SeparatorLabel],
  template: `
    <div liteSeparator></div>
    <div liteSeparator orientation="vertical"></div>
    <div liteSeparatorLabel>or</div>
  `,
})
export class Example {}
