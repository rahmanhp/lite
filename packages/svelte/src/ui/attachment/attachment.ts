import type { HTMLAttributes } from "svelte/elements";

export type AttachmentStatus = "ready" | "uploading" | "error";

export const LABELS = {
  image: "Image",
  uploading: (progress?: number) => (progress === undefined ? "Uploading" : `Uploading ${Math.round(progress)}%`),
  uploaded: (name: string) => `${name} uploaded`,
  error: "Upload failed",
  remove: (name: string) => `Remove ${name}`,
  retry: (name: string) => `Try ${name} again`,
};

export type AttachmentProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  /** File name. A long one is cut in the middle, so the extension stays visible. */
  name: string;
  /** The kind of file in words, such as "PDF". Taken from the extension when left out. */
  type?: string;
  /** Size in bytes, shown as KB or MB. */
  size?: number;
  /** Image to show as the thumbnail. */
  src?: string;
  status?: AttachmentStatus;
  /** 0 to 100 while uploading. */
  progress?: number;
  /** Shows Remove when set. Leave it out once the message is sent. */
  onRemove?: () => void;
  /** Shows Try again after an error. */
  onRetry?: () => void;
  labels?: Partial<typeof LABELS>;
};

export const IMAGES = /\.(png|jpe?g|gif|webp|avif|svg|heic|bmp)$/i;

/** 1200000 as "1.2 MB", 840000 as "840 KB". */
export function formatSize(bytes: number) {
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let unit = 0;
  while (value >= 1000 && unit < units.length - 1) {
    value /= 1000;
    unit += 1;
  }
  return `${value >= 10 || unit < 2 ? Math.round(value) : Number(value.toFixed(1))} ${units[unit]}`;
}
