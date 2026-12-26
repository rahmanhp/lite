import { Component, signal } from "@angular/core";
import {
  calendarStrokeIcon,
  folderStrokeIcon,
  homeStrokeIcon,
  menuStrokeIcon,
  starStrokeIcon,
  trayStrokeIcon,
} from "@liteds/icons-angular";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { NavDrawer, NavDrawerTrigger } from "@/components/ui/nav-drawer";
import { Sidebar, SidebarItem } from "@/components/ui/sidebar";
import { Icon } from "@/lib/icon";

/** Example content: replace it with your own. */
const content = {
  nav: "Main",
  menu: "Open menu",
  navItems: ["Home", "Projects", "Calendar", "Inbox", "Starred"],
  current: "Projects",
  parent: "Workspace",
  user: { initials: "AP", name: "Ana Putri" },
  title: "Projects",
  lead: "Everything your team is working on.",
  action: "New project",
  projects: [
    { name: "Website redesign", text: "8 of 12 tasks done" },
    { name: "Mobile app", text: "Starts 3 February" },
    { name: "Brand refresh", text: "Starts 20 February" },
  ],
} as const;

const ICONS = [homeStrokeIcon, folderStrokeIcon, calendarStrokeIcon, trayStrokeIcon, starStrokeIcon];

@Component({
  selector: "app-app-shell-nav",
  imports: [Icon, SidebarItem],
  host: { class: "contents" },
  template: `
    @for (label of content.navItems; track label; let i = $index) {
      <a liteSidebarItem href="#" [active]="label === content.current"> <svg [liteIcon]="ICONS[i]"></svg>&ngsp;{{ label }}</a>
    }
  `,
})
export class AppShellNav {
  protected readonly content = content;
  protected readonly ICONS = ICONS;
}

/** The frame of an app: sidebar, a header with breadcrumbs, and the page. On narrow screens the sidebar is a drawer. */
@Component({
  selector: "app-app-shell",
  imports: [
    AppShellNav,
    Avatar,
    AvatarFallback,
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
    Button,
    Icon,
    IconButton,
    NavDrawer,
    NavDrawerTrigger,
    Sidebar,
  ],
  host: { class: "contents" },
  template: `
    <div class="w-full @container">
      <div class="flex min-h-110 overflow-hidden rounded-lg border border-line bg-bg">
        <nav liteSidebar [aria-label]="content.nav" class="hidden h-auto w-50 @sm:flex">
          <app-app-shell-nav></app-app-shell-nav>
        </nav>
        <div class="flex min-w-0 flex-1 flex-col">
          <header class="flex h-14 items-center gap-2 border-b border-line px-4">
            <lite-nav-drawer [(open)]="open" [title]="content.nav" [closeWhenWide]="false" [trigger]="triggerContent">
              <ng-template #triggerContent>
                <button liteNavDrawerTrigger liteIconButton [aria-label]="content.menu" class="-ml-2 @sm:hidden">
                  <svg [liteIcon]="menuStrokeIcon"></svg>
                </button>
              </ng-template>
              <nav liteSidebar [aria-label]="content.nav" class="w-full border-r-0 bg-transparent">
                <app-app-shell-nav></app-app-shell-nav>
              </nav>
            </lite-nav-drawer>
            <nav liteBreadcrumb class="min-w-0 flex-1">
              <ol liteBreadcrumbList>
                <li liteBreadcrumbItem>
                  <a liteBreadcrumbLink href="#">{{ content.parent }}</a>
                </li>
                <li liteBreadcrumbSeparator></li>
                <li liteBreadcrumbItem>
                  <span liteBreadcrumbPage>{{ content.current }}</span>
                </li>
              </ol>
            </nav>
            <span liteAvatar role="img" [aria-label]="content.user.name">
              <span liteAvatarFallback>{{ content.user.initials }}</span>
            </span>
          </header>
          <div class="flex flex-1 flex-col gap-5 p-4 @sm:p-6">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
                <p class="text-small text-fg-muted">{{ content.lead }}</p>
              </div>
              <button liteButton>{{ content.action }}</button>
            </div>
            <ul class="divide-y divide-line rounded-lg border border-line">
              @for (project of content.projects; track project.name) {
                <li>
                  <a href="#" class="block px-4 py-3 transition-colors hover:bg-muted">
                    <span class="block text-small font-medium">{{ project.name }}</span>
                    <span class="block text-caption text-fg-muted">{{ project.text }}</span>
                  </a>
                </li>
              }
            </ul>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class AppShell {
  protected readonly open = signal(false);
  protected readonly content = content;
  protected readonly menuStrokeIcon = menuStrokeIcon;
}
