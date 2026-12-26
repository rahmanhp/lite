import { CalendarStrokeIcon, FolderStrokeIcon, HomeStrokeIcon, StarStrokeIcon, TrayStrokeIcon } from "@liteds/icons-svelte";

/** Example content: replace it with your own. */
export const content = {
  nav: "Main",
  navItems: ["Home", "Projects", "Calendar", "Inbox", "Starred"],
  title: "Projects",
  new: "New",
  back: "Projects",
  projects: [
    { name: "Website redesign", due: "Due 12 Jan", status: "In progress", tone: "secondary" },
    { name: "Mobile app", due: "Due 3 Feb", status: "Planned", tone: "outline" },
    { name: "Brand refresh", due: "Due 20 Feb", status: "Planned", tone: "outline" },
    { name: "Q3 report", due: "Done 2 Dec", status: "Done", tone: "success" },
  ],
  detail: {
    text: "A new site for the spring launch, built on Lite blocks.",
    rows: [
      ["Owner", "Ana Putri"],
      ["Due", "12 Jan"],
      ["Tasks", "8 of 12"],
    ],
    open: "Open project",
    share: "Share",
  },
} as const;

export const ICONS = [HomeStrokeIcon, FolderStrokeIcon, CalendarStrokeIcon, TrayStrokeIcon, StarStrokeIcon];
