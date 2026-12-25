export type AttachmentStatus = "ready" | "uploading" | "error";

export const LABELS = {
  image: "Image",
  uploading: (progress?: number) => (progress === undefined ? "Uploading" : `Uploading ${Math.round(progress)}%`),
  uploaded: (name: string) => `${name} uploaded`,
  error: "Upload failed",
  remove: (name: string) => `Remove ${name}`,
  retry: (name: string) => `Try ${name} again`,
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
