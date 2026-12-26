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
} from "@liteds/icons-vue";
import { h, type VNodeChild } from "vue";
import { fill } from "@/components/ui/input-utils";
import type { TreeViewItem } from "@/components/ui/tree-view";
import { agentDemo } from "@/content/agent-demo";
import { navigationDemo as c } from "@/content/navigation-demo";

/**
 * Working demos of the navigation, overlay and feedback components, for the docs pages and the component preview. They
 * keep their own state and change nothing outside their stage, except the theme toggle, which switches this site.
 */
export const Status = ({ children }: { children?: VNodeChild }) =>
  h("p", { role: "status", class: "text-center text-small text-fg-muted" }, [children]);

/** The files get their icons here, so the demo text stays plain data. */
export function withIcons(items: readonly TreeViewItem[]): TreeViewItem[] {
  return items.map((item) => ({
    ...item,
    icon: item.children
      ? (open) => (open ? h(FolderOpenStrokeIcon) : h(FolderStrokeIcon))
      : item.id === "readme"
        ? h(FileTextStrokeIcon)
        : h(FileCodeStrokeIcon),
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
