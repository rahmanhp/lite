import { CalendarStrokeIcon, FolderStrokeIcon, HomeStrokeIcon, StarStrokeIcon, TrayStrokeIcon } from "@liteds/icons-svelte";

/** Example content: replace it with your own. */
export const content = {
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

export const ICONS = [HomeStrokeIcon, FolderStrokeIcon, CalendarStrokeIcon, TrayStrokeIcon, StarStrokeIcon];
