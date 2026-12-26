import { Component, signal } from "@angular/core";
import { cubeStrokeIcon, menuStrokeIcon } from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { NavDrawer, NavDrawerTrigger } from "@/components/ui/nav-drawer";
import {
  NavigationMenu,
  NavigationMenuCard,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { Sidebar, SidebarItem } from "@/components/ui/sidebar";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";

/** Example content: replace it with your own. */
const content = {
  brand: "Studio Biru",
  nav: "Site",
  menu: "Open menu",
  product: "Product",
  products: [
    { title: "Projects", text: "Plan work and follow it." },
    { title: "Files", text: "Everything in one place." },
    { title: "Reports", text: "See what changed this week." },
    { title: "Integrations", text: "Use the tools you know." },
  ],
  links: ["Pricing", "Customers"],
  signIn: "Sign in",
  start: "Start free",
} as const;

/** The top of a product site: brand, a menu with cards, and two actions. On narrow screens the links move to a drawer. */
@Component({
  selector: "app-site-header",
  imports: [
    Button,
    Icon,
    IconButton,
    NavDrawer,
    NavDrawerTrigger,
    NavigationMenu,
    NavigationMenuCard,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTrigger,
    Portal,
    Sidebar,
    SidebarItem,
  ],
  host: { class: "contents" },
  template: `
    <div class="min-h-60 w-full @container">
      <header class="flex h-16 items-center gap-4 rounded-lg border border-line bg-bg px-4 @sm:px-6">
        <a href="#" class="flex shrink-0 items-center gap-2 text-body font-semibold whitespace-nowrap">
          <svg [liteIcon]="cubeStrokeIcon" class="size-6 text-link"></svg>&ngsp;{{ content.brand }}</a
        >
        <nav liteNavigationMenu [aria-label]="content.nav" class="hidden @sm:flex">
          <ul liteNavigationMenuList>
            <li liteNavigationMenuItem>
              <button liteNavigationMenuTrigger>{{ content.product }}</button>
              <div *litePortal liteNavigationMenuContent>
                <ul class="grid grid-cols-2 gap-1">
                  @for (item of content.products; track item.title) {
                    <li>
                      <a liteNavigationMenuCard href="#" [title]="item.title" [description]="item.text"></a>
                    </li>
                  }
                </ul>
              </div>
            </li>
            @for (link of content.links; track link) {
              <li liteNavigationMenuItem>
                <a liteNavigationMenuLink href="#">{{ link }}</a>
              </li>
            }
          </ul>
        </nav>
        <div class="ml-auto flex items-center gap-2">
          <button liteButton size="sm" variant="ghost" class="hidden @sm:inline-flex">{{ content.signIn }}</button>
          <button liteButton size="sm">{{ content.start }}</button>
          <lite-nav-drawer [(open)]="open" [title]="content.nav" [closeWhenWide]="false" [trigger]="triggerContent">
            <ng-template #triggerContent>
              <button liteNavDrawerTrigger liteIconButton [aria-label]="content.menu" class="@sm:hidden">
                <svg [liteIcon]="menuStrokeIcon"></svg>
              </button>
            </ng-template>
            <nav liteSidebar [aria-label]="content.nav" class="w-full border-r-0 bg-transparent">
              @for (label of [...content.products.map((item) => item.title), ...content.links, content.signIn]; track label) {
                <a liteSidebarItem href="#">{{ label }}</a>
              }
            </nav>
          </lite-nav-drawer>
        </div>
      </header>
    </div>
  `,
})
export class SiteHeader {
  protected readonly open = signal(false);
  protected readonly cubeStrokeIcon = cubeStrokeIcon;
  protected readonly content = content;
  protected readonly menuStrokeIcon = menuStrokeIcon;
}
