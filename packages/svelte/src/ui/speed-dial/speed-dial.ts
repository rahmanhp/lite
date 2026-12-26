import type { HTMLButtonAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";

export type SpeedDialAction = {
  label: string;
  icon: RenderNode;
  onSelect?: () => void;
  disabled?: boolean;
};

export type SpeedDialProps = Omit<HTMLButtonAttributes, "aria-label" | "children"> & {
  /** Names the button, such as "Create". */
  "aria-label": string;
  actions: readonly SpeedDialAction[];
  /** The icon of the button; it turns by 45 degrees while the actions are open. */
  icon?: RenderNode;
  side?: "top" | "bottom" | "left" | "right";
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};
