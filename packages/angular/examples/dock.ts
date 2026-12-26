import { Component } from "@angular/core";
import { homeStrokeIcon } from "@liteds/icons-angular";
import { Dock, DockItem } from "@/components/ui/dock";
import { Icon } from "@/lib/icon";

@Component({
  selector: "app-example",
  imports: [Dock, DockItem, Icon],
  template: `
    <nav liteDock aria-label="Apps" class="fixed bottom-4 left-1/2 -translate-x-1/2">
      <li liteDockItem label="Home" active href="/">
        <svg [liteIcon]="homeStrokeIcon"></svg>
      </li>
    </nav>
  `,
})
export class Example {
  protected readonly homeStrokeIcon = homeStrokeIcon;
}
