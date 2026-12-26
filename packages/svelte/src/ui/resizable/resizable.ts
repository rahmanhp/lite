import type { PaneGroupProps, PaneProps, PaneResizerProps } from "paneforge";
import { createContext } from "@/lib/context";

export const OrientationContext = createContext<"horizontal" | "vertical">("horizontal");

export type ResizablePanelGroupProps = Omit<PaneGroupProps, "direction"> & {
  /** Panels next to each other, or on top of each other. */
  orientation?: "horizontal" | "vertical";
};

export type ResizablePanelProps = PaneProps;

export type ResizableHandleProps = Omit<PaneResizerProps, "children"> & {
  /** Show the grip in the middle of the handle. */
  withHandle?: boolean;
};
