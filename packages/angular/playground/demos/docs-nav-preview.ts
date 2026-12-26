import { Component, signal } from "@angular/core";
import { cancelStrokeIcon, folderStrokeIcon, gearStrokeIcon, homeStrokeIcon, menuStrokeIcon, usersStrokeIcon } from "@liteds/icons-angular";
import { IconButton } from "@/components/ui/icon-button";
import { NavDrawer, NavDrawerTrigger } from "@/components/ui/nav-drawer";
import { PageNav, PageNavBar, useActiveSection } from "@/components/ui/page-nav";
import { Sidebar, SidebarItem, SidebarLabel } from "@/components/ui/sidebar";
import { preview as copy } from "@/content/preview";
import { Icon } from "@/lib/icon";
import { PreviewRow } from "./preview-row";
import { PreviewSection } from "./preview-section";

const s = copy.sections;

// The Navigation group's own sections, so scrolling this page moves the current mark.
const PAGE_ITEMS = [
  { id: "tabs", label: s.tabs.title },
  { id: "breadcrumb", label: s.breadcrumb.title },
  { id: "pagination", label: s.pagination.title },
  { id: "navigation-menu", label: s.navigationMenu.title },
  { id: "stepper", label: s.stepper.title },
  { id: "sidebar", label: s.sidebar.title },
  { id: "page-nav", label: s.pageNav.title },
];

const PAGE_IDS = PAGE_ITEMS.map((item) => item.id);

const DRAWER_ITEMS = [
  ["home", homeStrokeIcon],
  ["projects", folderStrokeIcon],
  ["team", usersStrokeIcon],
  ["settings", gearStrokeIcon],
] as const;

/** Docs navigation (Figma `Site / Page Nav` and the `Menu open` frames): Page Nav and Nav Drawer. */
@Component({
  selector: "app-docs-nav-preview",
  imports: [
    Icon,
    IconButton,
    NavDrawer,
    NavDrawerTrigger,
    PageNav,
    PageNavBar,
    PreviewRow,
    PreviewSection,
    Sidebar,
    SidebarItem,
    SidebarLabel,
  ],
  host: { class: "contents" },
  template: `
    <app-preview-section id="page-nav" [title]="s.pageNav.title">
      <p class="max-w-150 text-small text-fg-muted">{{ s.pageNav.lead }}</p>
      <div class="flex flex-wrap items-end gap-10">
        <app-preview-row [label]="s.pageNav.types.inline">
          <!-- The inline list always shown here; the page's own floating card is hidden in favour of the demo below. -->
          <nav litePageNav [items]="PAGE_ITEMS" [label]="s.pageNav.label" class="flex" barClassName="hidden wide:hidden"></nav>
        </app-preview-row>
        <app-preview-row [label]="s.pageNav.types.floating">
          <!-- Pinned to the bottom of a box instead of the viewport, so it opens upward without moving the page. -->
          <div class="relative h-90 w-[min(30rem,calc(100vw-2.5rem))]">
            <div
              litePageNavBar
              [items]="PAGE_ITEMS"
              [label]="s.pageNav.label"
              [active]="active()"
              class="absolute inset-x-0 bottom-0 mx-0 wide:block"
            ></div>
          </div>
        </app-preview-row>
      </div>
    </app-preview-section>
    <app-preview-section id="nav-drawer" [title]="s.navDrawer.title">
      <p class="max-w-150 text-small text-fg-muted">{{ s.navDrawer.lead }}</p>
      <lite-nav-drawer [(open)]="open" [title]="s.navDrawer.label" [closeWhenWide]="false" [trigger]="triggerContent"
        ><ng-template #triggerContent>
          <button liteNavDrawerTrigger liteIconButton variant="secondary" [aria-label]="open() ? s.navDrawer.close : s.navDrawer.open">
            @if (open()) {
              <svg [liteIcon]="cancelStrokeIcon"></svg>
            } @else {
              <svg [liteIcon]="menuStrokeIcon"></svg>
            }
          </button>
        </ng-template>
        <nav liteSidebar [aria-label]="s.navDrawer.label" class="w-full border-r-0 bg-bg">
          @for (item of DRAWER_ITEMS; track item[0]) {
            @let key = item[0]; @let Icon = item[1];
            <a liteSidebarItem href="#nav-drawer" [active]="key === 'projects'">
              <svg [liteIcon]="Icon"></svg>
              <span liteSidebarLabel>{{ s.sidebar.items[key] }}</span>
            </a>
          }
        </nav>
      </lite-nav-drawer>
    </app-preview-section>
  `,
})
export class DocsNavPreview {
  protected readonly open = signal(false);
  protected readonly active = useActiveSection(() => PAGE_IDS);
  protected readonly s = s;
  protected readonly PAGE_ITEMS = PAGE_ITEMS;
  protected readonly cancelStrokeIcon = cancelStrokeIcon;
  protected readonly menuStrokeIcon = menuStrokeIcon;
  protected readonly DRAWER_ITEMS = DRAWER_ITEMS;
}
