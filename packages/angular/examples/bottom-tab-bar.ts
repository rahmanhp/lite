import { Component } from "@angular/core";
import { homeSolidIcon, homeStrokeIcon } from "@liteds/icons-angular";
import { BottomTabBar, BottomTabBarItem } from "@/components/ui/bottom-tab-bar";

@Component({
  selector: "app-example",
  imports: [BottomTabBar, BottomTabBarItem],
  template: `
    <nav liteBottomTabBar aria-label="Main" class="md:hidden">
      <li liteBottomTabBarItem label="Home" active [icon]="{ icon: homeStrokeIcon }" [activeIcon]="{ icon: homeSolidIcon }" href="/"></li>
    </nav>
  `,
})
export class Example {
  protected readonly homeStrokeIcon = homeStrokeIcon;
  protected readonly homeSolidIcon = homeSolidIcon;
}
