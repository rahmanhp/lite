import {
  CalendarStrokeIcon,
  FolderStrokeIcon,
  HomeStrokeIcon,
  MenuStrokeIcon,
  StarStrokeIcon,
  TrayStrokeIcon,
} from "@liteds/icons-react-native";
import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Box } from "@/components/ui/box";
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
import { Pressable } from "@/components/ui/pressable";
import { Sidebar, SidebarItem } from "@/components/ui/sidebar";
import { Text } from "@/components/ui/text";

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
    <Box w="100%">
      <Box row minH={440} radius="card" border bg="bg" style={{ overflow: "hidden" }}>
        <Box flex>
          <Box row h={56} align="center" gap={2} borderBottom px={4}>
            <NavDrawer
              open={open}
              onOpenChange={setOpen}
              title={content.nav}
              closeWhenWide={false}
              trigger={
                <NavDrawerTrigger asChild>
                  <IconButton ml={-2} aria-label={content.menu}>
                    <MenuStrokeIcon />
                  </IconButton>
                </NavDrawerTrigger>
              }
            >
              <Sidebar bg="transparent" aria-label={content.nav} /* TODO(port): border-r-0 */>
                <NavItems />
              </Sidebar>
            </NavDrawer>
            <Breadcrumb flex>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink>{content.parent}</BreadcrumbLink>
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
          </Box>
          <Box flex gap={5} p={4}>
            <Box row wrap align="center" justify="between" gap={3}>
              <Box shrink>
                <Text variant="h4">{content.title}</Text>
                <Text variant="small" color="fgMuted">
                  {content.lead}
                </Text>
              </Box>
              <Button>{content.action}</Button>
            </Box>
            <Box divide radius="card" border>
              {content.projects.map((project) => (
                <Box key={project.name}>
                  <Pressable px={4} py={3}>
                    <Text variant="small" weight="medium">
                      {project.name}
                    </Text>
                    <Text variant="caption" color="fgMuted">
                      {project.text}
                    </Text>
                  </Pressable>
                </Box>
              ))}
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

function NavItems() {
  return content.navItems.map((label, i) => {
    const Glyph = ICONS[i];
    return (
      <SidebarItem key={label} active={label === content.current}>
        <Icon />
        {label}
      </SidebarItem>
    );
  });
}
