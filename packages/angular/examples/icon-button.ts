import { Component } from "@angular/core";
import { trashStrokeIcon } from "@liteds/icons-angular";
import { IconButton } from "@/components/ui/icon-button";
import { Icon } from "@/lib/icon";

@Component({
  selector: "app-example",
  imports: [Icon, IconButton],
  template: `
    <button liteIconButton variant="secondary" aria-label="Delete file">
      <svg [liteIcon]="trashStrokeIcon"></svg>
    </button>
  `,
})
export class Example {
  protected readonly trashStrokeIcon = trashStrokeIcon;
}
