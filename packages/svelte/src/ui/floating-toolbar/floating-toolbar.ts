import { Toolbar as ToolbarPrimitive } from "bits-ui";
import type { HTMLAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";

export const LABELS = { toolbar: "Text tools" };

export type FloatingToolbarProps = HTMLAttributes<HTMLDivElement> & {
  /** The buttons: FloatingToolbarButton and FloatingToolbarSeparator. */
  toolbar: RenderNode;
  /** The selected text, and "" when nothing is selected. */
  onSelectionChange?: (text: string) => void;
  labels?: Partial<typeof LABELS>;
};

/** Room for the bar above the selection, in pixels. */
export const BAR = 48;

export type FloatingToolbarButtonProps = ToolbarPrimitive.ButtonProps & {
  /** For a tool that is on or off, such as Bold. */
  pressed?: boolean;
};
