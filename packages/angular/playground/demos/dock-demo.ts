import { Component, input, signal } from "@angular/core";
import { trashStrokeIcon } from "@liteds/icons-angular";
import { Dock, DockItem, DockSeparator } from "@/components/ui/dock";
import { navigationDemo as c } from "@/content/navigation-demo";
import { Icon } from "@/lib/icon";
import { DOCK_ICONS } from "./shared";

@Component({
  selector: "app-dock-demo",
  imports: [Dock, DockItem, DockSeparator, Icon],
  host: { class: "contents" },
  template: `
    <div class="flex min-h-28 max-w-full items-end">
      <nav liteDock [aria-label]="c.dock.label" [magnify]="magnify()">
        @for (label of c.dock.items; track label; let i = $index) {
          <li
            liteDockItem
            [label]="label"
            [active]="open() === label"
            [badge]="i === 1 ? c.dock.badge : undefined"
            (click)="open.set(label)"
          >
            <svg [liteIcon]="DOCK_ICONS[i]"></svg>
          </li>
        }
        <li liteDockSeparator class="max-sm:hidden"></li>
        <li liteDockItem [label]="c.dock.trash" class="max-sm:hidden">
          <svg [liteIcon]="trashStrokeIcon"></svg>
        </li>
      </nav>
    </div>
  `,
})
export class DockDemo {
  readonly magnify = input<number>();
  protected readonly open = signal<string>(c.dock.items[0]);
  protected readonly c = c;
  protected readonly DOCK_ICONS = DOCK_ICONS;
  protected readonly trashStrokeIcon = trashStrokeIcon;
}
