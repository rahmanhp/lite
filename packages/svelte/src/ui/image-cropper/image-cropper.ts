import type { HTMLAttributes } from "svelte/elements";

export const LABELS = {
  picture: "Picture to crop. Drag it, or move it with the arrow keys.",
  zoom: "Zoom",
};

/** The part of the picture inside the frame, in pixels of the picture itself. */
export type CropArea = { x: number; y: number; width: number; height: number };

export type ImageCropperProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  src: string;
  /** Width divided by height: 1 for a square, 16 / 9 for a cover. */
  aspect?: number;
  /** A round frame, for profile pictures. The crop itself is still a square. */
  round?: boolean;
  maxZoom?: number;
  /** Called with the crop when the picture loads and after every change. Pass it to `cropImage`. */
  onCropChange?: (area: CropArea) => void;
  labels?: Partial<typeof LABELS>;
};

export type View = { x: number; y: number; zoom: number };

/** The crop for a view: its middle (0 to 1 of the picture) and its zoom, kept inside the picture. */
export function areaOf(size: { width: number; height: number }, aspect: number, view: View): CropArea {
  const width = Math.min(size.width, size.height * aspect) / view.zoom;
  const height = width / aspect;
  const keep = (middle: number, full: number, part: number) => Math.max(0, Math.min(full - part, middle * full - part / 2));
  return { x: keep(view.x, size.width, width), y: keep(view.y, size.height, height), width, height };
}

/** Cuts `area` out of a picture as a new file, `width` pixels wide. A picture from another site needs CORS. */
export async function cropImage(src: string, area: CropArea, width = Math.round(area.width), type = "image/png"): Promise<Blob> {
  const image = new Image();
  image.crossOrigin = "anonymous";
  image.src = src;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = Math.round((width * area.height) / area.width);
  canvas.getContext("2d")?.drawImage(image, area.x, area.y, area.width, area.height, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The picture could not be cropped."))), type),
  );
}
