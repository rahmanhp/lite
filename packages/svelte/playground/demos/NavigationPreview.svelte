<script lang="ts">
  import PreviewRow from "./PreviewRow.svelte";
  import PreviewSection from "./PreviewSection.svelte";
  import { ChevronLeftStrokeIcon, ChevronRightStrokeIcon } from "@liteds/icons-svelte";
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
  import { s, SIDEBAR } from "./navigation";
  import PreviewStepper from "./PreviewStepper.svelte";
  import PreviewTabs from "./PreviewTabs.svelte";

  /** Wave 4 (C7 Navigation): Tabs, Breadcrumb, Pagination, Navigation Menu, Stepper, Sidebar. */
</script>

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
          <BreadcrumbLink href="#breadcrumb">
            {s.breadcrumb.items.home}
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="#breadcrumb">
            {s.breadcrumb.items.docs}
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="#breadcrumb">
            {s.breadcrumb.items.components}
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>
            {s.breadcrumb.items.current}
          </BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  </PreviewRow>
  <PreviewRow label={s.breadcrumb.types.collapsed}>
    <Breadcrumb aria-label={`${s.breadcrumb.label} (${s.breadcrumb.types.collapsed})`}>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="#breadcrumb">
            {s.breadcrumb.items.home}
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="#breadcrumb" aria-label={s.breadcrumb.more}>
            <BreadcrumbEllipsis />
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>
            {s.breadcrumb.items.current}
          </BreadcrumbPage>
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
          <PaginationPrevious href="#pagination">
            {s.pagination.previous}
          </PaginationPrevious>
        </PaginationItem>
        {#each [1, 2, 3] as page (page)}
          <PaginationItem>
            <PaginationLink href="#pagination" isActive={page === 2}>
              {page}
            </PaginationLink>
          </PaginationItem>
        {/each}
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#pagination">10</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href="#pagination">
            {s.pagination.next}
          </PaginationNext>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  </PreviewRow>
  <PreviewRow label={s.pagination.types.simple}>
    <Pagination aria-label={`${s.pagination.label} (${s.pagination.types.simple})`} class="flex items-center gap-3">
      <IconButton variant="secondary" size="sm" aria-label={s.pagination.previousPage}>
        <ChevronLeftStrokeIcon />
      </IconButton>
      <span class="text-small text-fg-muted">{s.pagination.page}</span>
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
        <NavigationMenuTrigger>
          {s.navigationMenu.items.product}
        </NavigationMenuTrigger>
        <NavigationMenuContent>
          <ul class="flex flex-col gap-1">
            {#each Object.entries(s.navigationMenu.cards) as [key, card] (key)}
              <li><NavigationMenuCard href="#navigation-menu" title={card.title} description={card.description} /></li>
            {/each}
          </ul>
        </NavigationMenuContent>
      </NavigationMenuItem>
      <NavigationMenuItem>
        <NavigationMenuLink href="#navigation-menu" active>
          {s.navigationMenu.items.docs}
        </NavigationMenuLink>
      </NavigationMenuItem>
      <NavigationMenuItem>
        <NavigationMenuLink href="#navigation-menu">
          {s.navigationMenu.items.pricing}
        </NavigationMenuLink>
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
  <div class="flex flex-wrap gap-6">
    {#each [false, true] as const as collapsed (String(collapsed))}
      <div class="flex flex-col gap-3">
        <p class="text-caption text-fg-muted">{collapsed ? s.sidebar.types.collapsed : s.sidebar.types.expanded}</p>
        <div class="h-60 overflow-hidden rounded-lg border border-line">
          <Sidebar
            {collapsed}
            aria-label={`${s.sidebar.label} (${collapsed ? s.sidebar.types.collapsed : s.sidebar.types.expanded})`}
            class="border-r-0"
          >
            {#each SIDEBAR as [key, Icon] (key)}
              <SidebarItem href="#sidebar" active={key === "projects"}>
                <Icon aria-hidden="true" />
                <SidebarLabel>
                  {s.sidebar.items[key]}
                </SidebarLabel>
              </SidebarItem>
            {/each}
          </Sidebar>
        </div>
      </div>
    {/each}
  </div>
</PreviewSection>
