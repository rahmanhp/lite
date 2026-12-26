import type { Content } from "@/lib/content";

/** How far from the mouse, in item widths, the items still grow. */
export const REACH = 2.5;
export type DockItemOwnProps = {
  label: string;
  /** The page or app that is open now. */
  active?: boolean;
  /** A count on the corner of the icon. */
  badge?: Content;
  /** Use the child (a link) as the item; put the icon in it. */
  asChild?: boolean;
};
