"use client";

import { CancelStrokeIcon, FolderStrokeIcon, GearStrokeIcon, HomeStrokeIcon, MenuStrokeIcon, UsersStrokeIcon } from "@liteds/icons-react";
import { useState } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { NavDrawer, NavDrawerTrigger } from "@/components/ui/nav-drawer";
import { PageNav, PageNavBar, useActiveSection } from "@/components/ui/page-nav";
import { Sidebar, SidebarItem, SidebarLabel } from "@/components/ui/sidebar";
import { preview as copy } from "@/content/preview";
import { PreviewRow, PreviewSection } from "./preview-ui";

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
export function DocsNavPreview() {
  const [open, setOpen] = useState(false);
  const active = useActiveSection(PAGE_IDS);
  return (
    <>
      <PreviewSection id="page-nav" title={s.pageNav.title}>
        <p className="max-w-150 text-small text-fg-muted">{s.pageNav.lead}</p>
        <div className="flex flex-wrap items-end gap-10">
          <PreviewRow label={s.pageNav.types.inline}>
            {/* The inline list always shown here; the page's own floating card is hidden in favour of the demo below. */}
            <PageNav items={PAGE_ITEMS} label={s.pageNav.label} className="flex" barClassName="hidden wide:hidden" />
          </PreviewRow>
          <PreviewRow label={s.pageNav.types.floating}>
            {/* Pinned to the bottom of a box instead of the viewport, so it opens upward without moving the page. */}
            <div className="relative h-90 w-[min(30rem,calc(100vw-2.5rem))]">
              <PageNavBar
                items={PAGE_ITEMS}
                label={s.pageNav.label}
                active={active}
                className="absolute inset-x-0 bottom-0 mx-0 wide:block"
              />
            </div>
          </PreviewRow>
        </div>
      </PreviewSection>

      <PreviewSection id="nav-drawer" title={s.navDrawer.title}>
        <p className="max-w-150 text-small text-fg-muted">{s.navDrawer.lead}</p>
        <NavDrawer
          open={open}
          onOpenChange={setOpen}
          title={s.navDrawer.label}
          closeWhenWide={false}
          trigger={
            <NavDrawerTrigger asChild>
              <IconButton variant="secondary" aria-label={open ? s.navDrawer.close : s.navDrawer.open}>
                {open ? <CancelStrokeIcon /> : <MenuStrokeIcon />}
              </IconButton>
            </NavDrawerTrigger>
          }
        >
          <Sidebar aria-label={s.navDrawer.label} className="w-full border-r-0 bg-bg">
            {DRAWER_ITEMS.map(([key, Icon]) => (
              <SidebarItem key={key} href="#nav-drawer" active={key === "projects"}>
                <Icon />
                <SidebarLabel>{s.sidebar.items[key]}</SidebarLabel>
              </SidebarItem>
            ))}
          </Sidebar>
        </NavDrawer>
      </PreviewSection>
    </>
  );
}
