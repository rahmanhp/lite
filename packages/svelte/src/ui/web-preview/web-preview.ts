import { DesktopStrokeIcon, DeviceMobileStrokeIcon, DeviceTabletStrokeIcon } from "@liteds/icons-svelte";
import type { HTMLAttributes } from "svelte/elements";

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

export type WebPreviewProps = Omit<HTMLAttributes<HTMLElement>, "children" | "title"> & {
  /** The page to show. */
  src?: string;
  /** Its HTML, instead of `src`. */
  html?: string;
  /** What the page is, for screen readers. */
  title: string;
  /** The text of the address bar. `src` when left out. */
  address?: string;
  /** Lets people type another address. Called on Enter. */
  onAddressChange?: (address: string) => void;
  /** Back and Forward show up when one of them is set; one that is not set is off. */
  onBack?: () => void;
  onForward?: () => void;
  status?: "ready" | "loading" | "error";
  device?: WebPreviewDevice;
  onDeviceChange?: (device: WebPreviewDevice) => void;
  /** Shows Open in a new tab. */
  openHref?: string;
  /** What the page may do. Without `allow-same-origin` it cannot reach your site. */
  sandbox?: string;
  labels?: Partial<typeof LABELS>;
};

export const DEVICES = [
  ["desktop", DesktopStrokeIcon],
  ["tablet", DeviceTabletStrokeIcon],
  ["mobile", DeviceMobileStrokeIcon],
] as const;

export const subscribe = () => () => undefined;

export const WIDTH: Record<WebPreviewDevice, string> = { desktop: "100%", tablet: "768px", mobile: "375px" };
