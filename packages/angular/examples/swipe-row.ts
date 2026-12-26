import { Component } from "@angular/core";
import { archiveStrokeIcon, trashStrokeIcon } from "@liteds/icons-angular";
import { SwipeRow } from "@/components/ui/swipe-row";

@Component({
  selector: "app-example",
  imports: [SwipeRow],
  template: `
    <div
      liteSwipeRow
      [trailing]="[
        { label: 'Archive', icon: { icon: archiveStrokeIcon }, onSelect: archive },
        { label: 'Delete', icon: { icon: trashStrokeIcon }, tone: 'danger', onSelect: remove },
      ]"
    >
      …
    </div>
  `,
})
export class Example {
  protected readonly archiveStrokeIcon = archiveStrokeIcon;
  protected readonly trashStrokeIcon = trashStrokeIcon;
}
