/** @jsxImportSource preact */
import { calendarStrokeIcon, folderStrokeIcon, homeStrokeIcon, menuStrokeIcon, starStrokeIcon, trayStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { Avatar, AvatarFallback } from "@/components/ui/avatar/preact";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb/preact";
import { Button } from "@/components/ui/button/preact";
import { IconButton } from "@/components/ui/icon-button/preact";
import { NavDrawer, NavDrawerTrigger } from "@/components/ui/nav-drawer/preact";
import { Sidebar, SidebarItem } from "@/components/ui/sidebar/preact";
import { createIcon } from "@/lib/icon";

const HomeStrokeIcon = createIcon(homeStrokeIcon);
const FolderStrokeIcon = createIcon(folderStrokeIcon);
const CalendarStrokeIcon = createIcon(calendarStrokeIcon);
const TrayStrokeIcon = createIcon(trayStrokeIcon);
const StarStrokeIcon = createIcon(starStrokeIcon);
const MenuStrokeIcon = createIcon(menuStrokeIcon);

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
const ICONS = [HomeStrokeIcon, FolderStrokeIcon, CalendarStrokeIcon, TrayStrokeIcon, StarStrokeIcon];
/** The frame of an app: sidebar, a header with breadcrumbs, and the page. On narrow screens the sidebar is a drawer. */
export function AppShell() {
  const [open, setOpen] = useState(false);
  return (
    <div className="w-full @container">
      <div className="flex min-h-110 overflow-hidden rounded-lg border border-line bg-bg">
        <Sidebar aria-label={content.nav} className="hidden h-auto w-50 @sm:flex">
          <NavItems />
        </Sidebar>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-14 items-center gap-2 border-b border-line px-4">
            <NavDrawer
              open={open}
              onOpenChange={setOpen}
              title={content.nav}
              closeWhenWide={false}
              trigger={
                <NavDrawerTrigger asChild>
                  <IconButton aria-label={content.menu} className="-ml-2 @sm:hidden">
                    <MenuStrokeIcon />
                  </IconButton>
                </NavDrawerTrigger>
              }
            >
              <Sidebar aria-label={content.nav} className="w-full border-r-0 bg-transparent">
                <NavItems />
              </Sidebar>
            </NavDrawer>
            <Breadcrumb className="min-w-0 flex-1">
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="#">{content.parent}</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>{content.current}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
            <Avatar role="img" aria-label={content.user.name}>
              <AvatarFallback>{content.user.initials}</AvatarFallback>
            </Avatar>
          </header>
          <div className="flex flex-1 flex-col gap-5 p-4 @sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-h4 font-semibold">{content.title}</h2>
                <p className="text-small text-fg-muted">{content.lead}</p>
              </div>
              <Button>{content.action}</Button>
            </div>
            <ul className="divide-y divide-line rounded-lg border border-line">
              {content.projects.map((project) => (
                <li key={project.name}>
                  <a href="#" className="block px-4 py-3 transition-colors hover:bg-muted">
                    <span className="block text-small font-medium">{project.name}</span>
                    <span className="block text-caption text-fg-muted">{project.text}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
function NavItems() {
  return content.navItems.map((label, i) => {
    const Icon = ICONS[i];
    return (
      <SidebarItem key={label} href="#" active={label === content.current}>
        <Icon aria-hidden="true" />
        {label}
      </SidebarItem>
    );
  });
}
