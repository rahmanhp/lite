import { ChevronLeftStrokeIcon, ChevronRightStrokeIcon, FolderStrokeIcon, GearStrokeIcon, HomeStrokeIcon, UsersStrokeIcon } from "@liteds/icons-react";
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
import { Step, Stepper } from "@/components/ui/stepper";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { preview as copy } from "@/content/preview";
import { PreviewRow, PreviewSection } from "./preview-ui";

const s = copy.sections;
const TAB_KEYS = ["overview", "activity", "settings"] as const;
const STEP_KEYS = ["account", "shipping", "payment", "review"] as const;
const SIDEBAR = [
  ["home", HomeStrokeIcon],
  ["projects", FolderStrokeIcon],
  ["team", UsersStrokeIcon],
  ["settings", GearStrokeIcon],
] as const;

function PreviewTabs({ variant }: { variant: "line" | "pill" }) {
  return (
    <Tabs defaultValue="overview" className="w-full max-w-120">
      <TabsList variant={variant} aria-label={`${s.tabs.label} (${s.tabs.types[variant]})`}>
        {TAB_KEYS.map((key) => (
          <TabsTrigger key={key} value={key}>
            {s.tabs.items[key]}
          </TabsTrigger>
        ))}
      </TabsList>
      {TAB_KEYS.map((key) => (
        <TabsContent key={key} value={key} className="text-small text-fg-muted">
          {s.tabs.panels[key]}
        </TabsContent>
      ))}
    </Tabs>
  );
}

function PreviewStepper({ orientation }: { orientation: "horizontal" | "vertical" }) {
  return (
    <Stepper orientation={orientation} aria-label={`${s.stepper.label} (${s.stepper.types[orientation]})`}>
      {STEP_KEYS.map((key, i) => (
        <Step
          key={key}
          index={i + 1}
          status={i < 1 ? "done" : i === 1 ? "current" : "upcoming"}
          statusLabel={i < 1 ? s.stepper.completed : undefined}
        >
          {s.stepper.steps[key]}
        </Step>
      ))}
    </Stepper>
  );
}

/** Wave 4 (C7 Navigation): Tabs, Breadcrumb, Pagination, Navigation Menu, Stepper, Sidebar. */
export function NavigationPreview() {
  return (
    <>
      <PreviewSection id="tabs" title={s.tabs.title}>
        <PreviewRow label={s.tabs.types.line}>
          <PreviewTabs variant="line" />
        </PreviewRow>
        <PreviewRow label={s.tabs.types.pill}>
          <PreviewTabs variant="pill" />
        </PreviewRow>
      </PreviewSection>

      <PreviewSection id="breadcrumb" title={s.breadcrumb.title}>
        <PreviewRow label={s.breadcrumb.types.full}>
          <Breadcrumb aria-label={`${s.breadcrumb.label} (${s.breadcrumb.types.full})`}>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="#breadcrumb">{s.breadcrumb.items.home}</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink href="#breadcrumb">{s.breadcrumb.items.docs}</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink href="#breadcrumb">{s.breadcrumb.items.components}</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{s.breadcrumb.items.current}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </PreviewRow>
        <PreviewRow label={s.breadcrumb.types.collapsed}>
          <Breadcrumb aria-label={`${s.breadcrumb.label} (${s.breadcrumb.types.collapsed})`}>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="#breadcrumb">{s.breadcrumb.items.home}</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink href="#breadcrumb" aria-label={s.breadcrumb.more}>
                  <BreadcrumbEllipsis />
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{s.breadcrumb.items.current}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </PreviewRow>
      </PreviewSection>

      <PreviewSection id="pagination" title={s.pagination.title}>
        <PreviewRow label={s.pagination.types.full}>
          <Pagination aria-label={`${s.pagination.label} (${s.pagination.types.full})`}>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious href="#pagination">{s.pagination.previous}</PaginationPrevious>
              </PaginationItem>
              {[1, 2, 3].map((page) => (
                <PaginationItem key={page}>
                  <PaginationLink href="#pagination" isActive={page === 2}>
                    {page}
                  </PaginationLink>
                </PaginationItem>
              ))}
              <PaginationItem>
                <PaginationEllipsis />
              </PaginationItem>
              <PaginationItem>
                <PaginationLink href="#pagination">10</PaginationLink>
              </PaginationItem>
              <PaginationItem>
                <PaginationNext href="#pagination">{s.pagination.next}</PaginationNext>
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </PreviewRow>
        <PreviewRow label={s.pagination.types.simple}>
          <Pagination
            aria-label={`${s.pagination.label} (${s.pagination.types.simple})`}
            className="flex items-center gap-3"
          >
            <IconButton variant="secondary" size="sm" aria-label={s.pagination.previousPage}>
              <ChevronLeftStrokeIcon />
            </IconButton>
            <span className="text-small text-fg-muted">{s.pagination.page}</span>
            <IconButton variant="secondary" size="sm" aria-label={s.pagination.nextPage}>
              <ChevronRightStrokeIcon />
            </IconButton>
          </Pagination>
        </PreviewRow>
      </PreviewSection>

      <PreviewSection id="navigation-menu" title={s.navigationMenu.title}>
        <NavigationMenu aria-label={s.navigationMenu.label}>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger>{s.navigationMenu.items.product}</NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul className="flex flex-col gap-1">
                  {Object.entries(s.navigationMenu.cards).map(([key, card]) => (
                    <li key={key}>
                      <NavigationMenuCard href="#navigation-menu" title={card.title} description={card.description} />
                    </li>
                  ))}
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink href="#navigation-menu" active>
                {s.navigationMenu.items.docs}
              </NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink href="#navigation-menu">{s.navigationMenu.items.pricing}</NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      </PreviewSection>

      <PreviewSection id="stepper" title={s.stepper.title}>
        <PreviewRow label={s.stepper.types.horizontal}>
          <PreviewStepper orientation="horizontal" />
        </PreviewRow>
        <PreviewRow label={s.stepper.types.vertical}>
          <PreviewStepper orientation="vertical" />
        </PreviewRow>
      </PreviewSection>

      <PreviewSection id="sidebar" title={s.sidebar.title}>
        <div className="flex flex-wrap gap-6">
          {([false, true] as const).map((collapsed) => (
            <div key={String(collapsed)} className="flex flex-col gap-3">
              <p className="text-caption text-fg-muted">
                {collapsed ? s.sidebar.types.collapsed : s.sidebar.types.expanded}
              </p>
              <div className="h-60 overflow-hidden rounded-lg border border-line">
                <Sidebar
                  collapsed={collapsed}
                  aria-label={`${s.sidebar.label} (${collapsed ? s.sidebar.types.collapsed : s.sidebar.types.expanded})`}
                  className="border-r-0"
                >
                  {SIDEBAR.map(([key, Icon]) => (
                    <SidebarItem key={key} href="#sidebar" active={key === "projects"}>
                      <Icon aria-hidden="true" />
                      <SidebarLabel>{s.sidebar.items[key]}</SidebarLabel>
                    </SidebarItem>
                  ))}
                </Sidebar>
              </div>
            </div>
          ))}
        </div>
      </PreviewSection>
    </>
  );
}
