import type { HTMLAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";

export type DeviceMockProps = HTMLAttributes<HTMLDivElement> & {
  device?: "phone" | "tablet" | "laptop" | "browser";
  /** The address in the bar of the browser. */
  url?: RenderNode;
};

export const BODY = "bg-(--liteds-neutral-900) shadow-lg ring-1 ring-(--liteds-neutral-700)";

export const SCREEN = "relative size-full overflow-hidden bg-bg text-fg";
