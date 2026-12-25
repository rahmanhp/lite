import { DesktopStrokeIcon, DeviceMobileStrokeIcon, DeviceTabletStrokeIcon } from "@liteds/icons-vue";

export type WebPreviewDevice = "desktop" | "tablet" | "mobile";

export const LABELS = {
  preview: "Web preview",
  back: "Back",
  forward: "Forward",
  reload: "Reload",
  address: "Address",
  open: "Open in a new tab",
  size: "Screen size",
  desktop: "Desktop",
  tablet: "Tablet",
  mobile: "Phone",
  loading: "Loading the page",
  errorTitle: "The page did not load",
  errorText: "Check that it is running, then reload.",
};

export const DEVICES = [
  ["desktop", DesktopStrokeIcon],
  ["tablet", DeviceTabletStrokeIcon],
  ["mobile", DeviceMobileStrokeIcon],
] as const;

export const WIDTH: Record<WebPreviewDevice, string> = { desktop: "100%", tablet: "768px", mobile: "375px" };
