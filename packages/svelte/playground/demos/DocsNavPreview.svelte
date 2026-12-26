<script lang="ts">
  import PreviewRow from "./PreviewRow.svelte";
  import PreviewSection from "./PreviewSection.svelte";
  import {
    CancelStrokeIcon,
    FolderStrokeIcon,
    GearStrokeIcon,
    HomeStrokeIcon,
    MenuStrokeIcon,
    UsersStrokeIcon,
  } from "@liteds/icons-svelte";
  import { IconButton } from "@/components/ui/icon-button";
  import { NavDrawer, NavDrawerTrigger } from "@/components/ui/nav-drawer";
  import { PageNav, PageNavBar, useActiveSection } from "@/components/ui/page-nav";
  import { Sidebar, SidebarItem, SidebarLabel } from "@/components/ui/sidebar";
  import { preview as copy } from "@/content/preview";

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
    ["home", HomeStrokeIcon],
    ["projects", FolderStrokeIcon],
    ["team", UsersStrokeIcon],
    ["settings", GearStrokeIcon],
  ] as const;

  /** Docs navigation (Figma `Site / Page Nav` and the `Menu open` frames): Page Nav and Nav Drawer. */

  let open = $state(false);
  const active = useActiveSection(() => PAGE_IDS);
</script>

<PreviewSection id="page-nav" title={s.pageNav.title}>
  <p class="max-w-150 text-small text-fg-muted">{s.pageNav.lead}</p>
  <div class="flex flex-wrap items-end gap-10">
    <PreviewRow label={s.pageNav.types.inline}>
      <!-- The inline list always shown here; the page's own floating card is hidden in favour of the demo below. -->
      <PageNav items={PAGE_ITEMS} label={s.pageNav.label} class="flex" barClassName="hidden wide:hidden" />
    </PreviewRow>
    <PreviewRow label={s.pageNav.types.floating}>
      <!-- Pinned to the bottom of a box instead of the viewport, so it opens upward without moving the page. -->
      <div class="relative h-90 w-[min(30rem,calc(100vw-2.5rem))]">
        <PageNavBar
          items={PAGE_ITEMS}
          label={s.pageNav.label}
          active={active.current}
          class="absolute inset-x-0 bottom-0 mx-0 wide:block"
        />
      </div>
    </PreviewRow>
  </div>
</PreviewSection>
<PreviewSection id="nav-drawer" title={s.navDrawer.title}>
  <p class="max-w-150 text-small text-fg-muted">{s.navDrawer.lead}</p>
  <NavDrawer {open} onOpenChange={(next) => (open = next)} title={s.navDrawer.label} closeWhenWide={false}>
    {#snippet trigger()}
      <NavDrawerTrigger>
        {#snippet child({ props })}
          <IconButton {...props} variant="secondary" aria-label={open ? s.navDrawer.close : s.navDrawer.open}>
            {#if open}
              <CancelStrokeIcon />
            {:else}
              <MenuStrokeIcon />
            {/if}
          </IconButton>
        {/snippet}
      </NavDrawerTrigger>
    {/snippet}
    <Sidebar aria-label={s.navDrawer.label} class="w-full border-r-0 bg-bg">
      {#each DRAWER_ITEMS as [key, Icon] (key)}
        <SidebarItem href="#nav-drawer" active={key === "projects"}>
          <Icon />
          <SidebarLabel>
            {s.sidebar.items[key]}
          </SidebarLabel>
        </SidebarItem>
      {/each}
    </Sidebar>
  </NavDrawer>
</PreviewSection>
