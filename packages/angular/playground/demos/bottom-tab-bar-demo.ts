import { Component, signal } from "@angular/core";
import { BottomTabBar, BottomTabBarItem } from "@/components/ui/bottom-tab-bar";
import { navigationDemo as c } from "@/content/navigation-demo";
import { Icon } from "@/lib/icon";
import { TAB_ICONS } from "./shared";

@Component({
  selector: "app-bottom-tab-bar-demo",
  imports: [BottomTabBar, BottomTabBarItem, Icon],
  host: { class: "contents" },
  template: `
    <div class="flex h-96 w-full max-w-80 flex-col overflow-hidden rounded-xl border border-line bg-bg text-left shadow-sm">
      <div class="flex flex-1 flex-col gap-3 p-5">
        <p class="text-h4 text-fg">{{ open() === c.tabs.items[0] ? c.tabs.title : open() }}</p>
        @if (open() === c.tabs.items[0]) {
          <p class="text-small text-fg-muted">{{ c.tabs.text }}</p>
        }
        <span aria-hidden="true" class="h-24 rounded-lg bg-muted"></span>
        <span aria-hidden="true" class="h-12 rounded-lg bg-muted"></span>
      </div>
      <nav liteBottomTabBar [aria-label]="c.tabs.label">
        @for (label of c.tabs.items; track label; let i = $index) {
          <li
            liteBottomTabBarItem
            [label]="label"
            [active]="open() === label"
            [badge]="i === 2 ? c.tabs.badge : undefined"
            [badgeLabel]="c.tabs.badgeLabel"
            (click)="open.set(label)"
            [icon]="iconContent"
            [activeIcon]="activeIconContent"
          >
            <ng-template #iconContent> <svg [liteIcon]="TAB_ICONS[i][0]"></svg> </ng-template
            ><ng-template #activeIconContent>
              <svg [liteIcon]="TAB_ICONS[i][1]"></svg>
            </ng-template>
          </li>
        }
      </nav>
    </div>
  `,
})
export class BottomTabBarDemo {
  protected readonly open = signal<string>(c.tabs.items[0]);
  protected readonly c = c;
  protected readonly TAB_ICONS = TAB_ICONS;
}
