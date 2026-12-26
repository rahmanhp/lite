import { Component } from "@angular/core";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { Portal } from "@/lib/overlay";

@Component({
  selector: "app-example",
  imports: [
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTrigger,
    Portal,
  ],
  template: `
    <nav liteNavigationMenu aria-label="Main">
      <ul liteNavigationMenuList>
        <li liteNavigationMenuItem>
          <button liteNavigationMenuTrigger>Product</button>
          <div *litePortal liteNavigationMenuContent>…</div>
        </li>
        <li liteNavigationMenuItem>
          <a liteNavigationMenuLink href="/docs" active>Docs</a>
        </li>
      </ul>
    </nav>
  `,
})
export class Example {}
