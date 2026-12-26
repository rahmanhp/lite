import { Component } from "@angular/core";
import { ButtonGroup, ButtonGroupItem } from "@/components/ui/button-group";

@Component({
  selector: "app-example",
  imports: [ButtonGroup, ButtonGroupItem],
  template: `
    <div liteButtonGroup aria-label="Range">
      <button liteButtonGroupItem aria-pressed="false">Day</button>
      <button liteButtonGroupItem aria-pressed="true">Week</button>
    </div>
  `,
})
export class Example {}
