export const LABELS = {
  viewer: "Pictures",
  counter: "{index} of {total}",
  previous: "Previous picture",
  next: "Next picture",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  close: "Close",
  show: "Show picture {index}: {alt}",
};

export type LightboxImage = {
  src: string;
  /** What the picture shows. */
  alt: string;
  caption?: string;
  /** A small version for the strip; `src` when left out. */
  thumbnail?: string;
};

export type LightboxProps = {
  images: readonly LightboxImage[];
  /** The picture that is open, or null when the viewer is closed. */
  index: number | null;
  onIndexChange?: (index: number | null) => void;
  /** The strip of small pictures at the bottom. */
  thumbnails?: boolean;
  labels?: Partial<typeof LABELS>;
};

/** How far a finger has to go, in pixels, to turn to the next picture. */
export const SWIPE = 56;
