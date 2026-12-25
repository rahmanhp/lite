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

/** How far a finger has to go, in pixels, to turn to the next picture. */
export const SWIPE = 56;
