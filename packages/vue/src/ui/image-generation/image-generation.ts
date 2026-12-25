export const LABELS = {
  images: "Images",
  waiting: "Waiting",
  creating: (progress?: number) => (progress === undefined ? "Creating" : `Creating ${Math.round(progress)}%`),
  ready: (count: number) => (count === 1 ? "The image is ready" : `${count} images are ready`),
  error: "This image could not be made",
  retry: "Try again",
  download: (name: string) => `Download ${name}`,
  select: (name: string) => `Choose ${name}`,
};

export type GeneratedImage = {
  id: string;
  status?: "waiting" | "creating" | "done" | "error";
  /** 0 to 100 while it is made. */
  progress?: number;
  /** The image. While it is made, a rough version shows up blurred and gets sharper with `progress`. */
  src?: string;
  /** What is on it, in words. */
  alt: string;
};
