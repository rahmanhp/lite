import { icon, icon2, icon3 } from "./icons.svelte";
import {
  CalendarStrokeIcon,
  CameraStrokeIcon,
  ChatCircleStrokeIcon,
  FileCodeStrokeIcon,
  FileTextStrokeIcon,
  FolderOpenStrokeIcon,
  FolderStrokeIcon,
  GearStrokeIcon,
  HomeSolidIcon,
  HomeStrokeIcon,
  ImageStrokeIcon,
  MagnifyingSolidIcon,
  MagnifyingStrokeIcon,
  MicrophoneStrokeIcon,
  NoteTextStrokeIcon,
  PersonSolidIcon,
  PersonStrokeIcon,
  ShoppingBagSolidIcon,
  ShoppingBagStrokeIcon,
} from "@liteds/icons-svelte";
import { fill } from "@/components/ui/input-utils";
import type { TreeViewItem } from "@/components/ui/tree-view";
import { agentDemo } from "@/content/agent-demo";
import { navigationDemo as c } from "@/content/navigation-demo";

/** The files get their icons here, so the demo text stays plain data. */
export function withIcons(items: readonly TreeViewItem[]): TreeViewItem[] {
  return items.map((item) => ({
    ...item,
    icon: item.children ? icon : item.id === "readme" ? icon2 : icon3,
    children: item.children && withIcons(item.children),
  }));
}

export const files = withIcons(c.tree.items);

export const DOCK_ICONS = [HomeStrokeIcon, ChatCircleStrokeIcon, CalendarStrokeIcon, ImageStrokeIcon, GearStrokeIcon];

export const TAB_ICONS = [
  [HomeStrokeIcon, HomeSolidIcon],
  [MagnifyingStrokeIcon, MagnifyingSolidIcon],
  [ShoppingBagStrokeIcon, ShoppingBagSolidIcon],
  [PersonStrokeIcon, PersonSolidIcon],
];

export const DIAL_ICONS = [NoteTextStrokeIcon, CameraStrokeIcon, MicrophoneStrokeIcon];

export const pictures = agentDemo.images.items.map((image, i) => ({ src: image.src, alt: image.alt, caption: c.lightbox.captions[i] }));

export const TOUR = ["#tour-search", "#tour-create", "#tour-members"];

export const gigabytes = (n: number) => fill(c.usage.unit, { n });

export const MINUTE = 60_000;
