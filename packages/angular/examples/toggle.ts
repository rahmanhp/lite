import { Component } from "@angular/core";
import { textBoldStrokeIcon } from "@liteds/icons-angular";
import { Toggle } from "@/components/ui/toggle";
import { Icon } from "@/lib/icon";

@Component({
  selector: "app-example",
  imports: [Icon, Toggle],
  template: `
    <button liteToggle aria-label="Bold" [pressed]="true">
      <svg [liteIcon]="textBoldStrokeIcon"></svg>
    </button>
  `,
})
export class Example {
  protected readonly textBoldStrokeIcon = textBoldStrokeIcon;
}
