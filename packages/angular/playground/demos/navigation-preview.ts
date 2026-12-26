import { Component } from "@angular/core";
import { chevronLeftStrokeIcon, chevronRightStrokeIcon } from "@liteds/icons-angular";
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { IconButton } from "@/components/ui/icon-button";
import {
  NavigationMenu,
  NavigationMenuCard,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Sidebar, SidebarItem, SidebarLabel } from "@/components/ui/sidebar";
import { Icon } from "@/lib/icon";
import { PreviewRow } from "./preview-row";
import { PreviewSection } from "./preview-section";
import { PreviewStepper } from "./preview-stepper";
import { PreviewTabs } from "./preview-tabs";
import { s, SIDEBAR } from "./shared";

/** Wave 4 (C7 Navigation): Tabs, Breadcrumb, Pagination, Navigation Menu, Stepper, Sidebar. */
@Component({
  selector: "app-navigation-preview",
  imports: [
    Breadcrumb,
    BreadcrumbEllipsis,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
    Icon,
    IconButton,
    NavigationMenu,
    NavigationMenuCard,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTrigger,
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
    PreviewRow,
    PreviewSection,
    PreviewStepper,
    PreviewTabs,
    Sidebar,
    SidebarItem,
    SidebarLabel,
  ],
  host: { class: "contents" },
  template: `
    <app-preview-section id="tabs" [title]="s.tabs.title">
      <app-preview-row [label]="s.tabs.types.line">
        <app-preview-tabs variant="line"></app-preview-tabs>
      </app-preview-row>
      <app-preview-row [label]="s.tabs.types.pill">
        <app-preview-tabs variant="pill"></app-preview-tabs>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="breadcrumb" [title]="s.breadcrumb.title">
      <app-preview-row [label]="s.breadcrumb.types.full">
        <nav liteBreadcrumb [aria-label]="s.breadcrumb.label + ' (' + s.breadcrumb.types.full + ')'">
          <ol liteBreadcrumbList>
            <li liteBreadcrumbItem>
              <a liteBreadcrumbLink href="#breadcrumb">{{ s.breadcrumb.items.home }}</a>
            </li>
            <li liteBreadcrumbSeparator></li>
            <li liteBreadcrumbItem>
              <a liteBreadcrumbLink href="#breadcrumb">{{ s.breadcrumb.items.docs }}</a>
            </li>
            <li liteBreadcrumbSeparator></li>
            <li liteBreadcrumbItem>
              <a liteBreadcrumbLink href="#breadcrumb">{{ s.breadcrumb.items.components }}</a>
            </li>
            <li liteBreadcrumbSeparator></li>
            <li liteBreadcrumbItem>
              <span liteBreadcrumbPage>{{ s.breadcrumb.items.current }}</span>
            </li>
          </ol>
        </nav>
      </app-preview-row>
      <app-preview-row [label]="s.breadcrumb.types.collapsed">
        <nav liteBreadcrumb [aria-label]="s.breadcrumb.label + ' (' + s.breadcrumb.types.collapsed + ')'">
          <ol liteBreadcrumbList>
            <li liteBreadcrumbItem>
              <a liteBreadcrumbLink href="#breadcrumb">{{ s.breadcrumb.items.home }}</a>
            </li>
            <li liteBreadcrumbSeparator></li>
            <li liteBreadcrumbItem>
              <a liteBreadcrumbLink href="#breadcrumb" [aria-label]="s.breadcrumb.more">
                <span liteBreadcrumbEllipsis></span>
              </a>
            </li>
            <li liteBreadcrumbSeparator></li>
            <li liteBreadcrumbItem>
              <span liteBreadcrumbPage>{{ s.breadcrumb.items.current }}</span>
            </li>
          </ol>
        </nav>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="pagination" [title]="s.pagination.title">
      <app-preview-row [label]="s.pagination.types.full">
        <nav litePagination [aria-label]="s.pagination.label + ' (' + s.pagination.types.full + ')'">
          <ul litePaginationContent>
            <li litePaginationItem>
              <a litePaginationPrevious href="#pagination">{{ s.pagination.previous }}</a>
            </li>
            @for (page of [1, 2, 3]; track page) {
              <li litePaginationItem>
                <a litePaginationLink href="#pagination" [isActive]="page === 2">{{ page }}</a>
              </li>
            }
            <li litePaginationItem>
              <span litePaginationEllipsis></span>
            </li>
            <li litePaginationItem>
              <a litePaginationLink href="#pagination">10</a>
            </li>
            <li litePaginationItem>
              <a litePaginationNext href="#pagination">{{ s.pagination.next }}</a>
            </li>
          </ul>
        </nav>
      </app-preview-row>
      <app-preview-row [label]="s.pagination.types.simple">
        <nav litePagination [aria-label]="s.pagination.label + ' (' + s.pagination.types.simple + ')'" class="flex items-center gap-3">
          <button liteIconButton variant="secondary" size="sm" [aria-label]="s.pagination.previousPage">
            <svg [liteIcon]="chevronLeftStrokeIcon"></svg>
          </button>
          <span class="text-small text-fg-muted">{{ s.pagination.page }}</span>
          <button liteIconButton variant="secondary" size="sm" [aria-label]="s.pagination.nextPage">
            <svg [liteIcon]="chevronRightStrokeIcon"></svg>
          </button>
        </nav>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="navigation-menu" [title]="s.navigationMenu.title">
      <nav liteNavigationMenu [aria-label]="s.navigationMenu.label">
        <ul liteNavigationMenuList>
          <li liteNavigationMenuItem>
            <button liteNavigationMenuTrigger>{{ s.navigationMenu.items.product }}</button>
            <div liteNavigationMenuContent>
              <ul class="flex flex-col gap-1">
                @for (item of Object.entries(s.navigationMenu.cards); track item[0]) {
                  @let key = item[0]; @let card = item[1];
                  <li>
                    <a liteNavigationMenuCard href="#navigation-menu" [title]="card.title" [description]="card.description"></a>
                  </li>
                }
              </ul>
            </div>
          </li>
          <li liteNavigationMenuItem>
            <a liteNavigationMenuLink href="#navigation-menu" active>{{ s.navigationMenu.items.docs }}</a>
          </li>
          <li liteNavigationMenuItem>
            <a liteNavigationMenuLink href="#navigation-menu">{{ s.navigationMenu.items.pricing }}</a>
          </li>
        </ul>
      </nav>
    </app-preview-section>
    <app-preview-section id="stepper" [title]="s.stepper.title">
      <app-preview-row [label]="s.stepper.types.horizontal">
        <app-preview-stepper orientation="horizontal"></app-preview-stepper>
      </app-preview-row>
      <app-preview-row [label]="s.stepper.types.vertical">
        <app-preview-stepper orientation="vertical"></app-preview-stepper>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="sidebar" [title]="s.sidebar.title">
      <div class="flex flex-wrap gap-6">
        @for (collapsed of [false, true]; track String(collapsed)) {
          <div class="flex flex-col gap-3">
            <p class="text-caption text-fg-muted">{{ collapsed ? s.sidebar.types.collapsed : s.sidebar.types.expanded }}</p>
            <div class="h-60 overflow-hidden rounded-lg border border-line">
              <nav
                liteSidebar
                [collapsed]="collapsed"
                [aria-label]="s.sidebar.label + ' (' + (collapsed ? s.sidebar.types.collapsed : s.sidebar.types.expanded) + ')'"
                class="border-r-0"
              >
                @for (item of SIDEBAR; track item[0]) {
                  @let key = item[0]; @let Icon = item[1];
                  <a liteSidebarItem href="#sidebar" [active]="key === 'projects'">
                    <svg [liteIcon]="Icon"></svg>
                    <span liteSidebarLabel>{{ s.sidebar.items[key] }}</span>
                  </a>
                }
              </nav>
            </div>
          </div>
        }
      </div>
    </app-preview-section>
  `,
})
export class NavigationPreview {
  protected readonly s = s;
  protected readonly chevronLeftStrokeIcon = chevronLeftStrokeIcon;
  protected readonly chevronRightStrokeIcon = chevronRightStrokeIcon;
  protected readonly Object = Object;
  protected readonly String = String;
  protected readonly SIDEBAR = SIDEBAR;
}
