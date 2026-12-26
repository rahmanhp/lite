import type { HTMLAttributes } from "svelte/elements";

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

export type ImageGenerationProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  images: GeneratedImage[];
  /** What people asked for, shown under the images. */
  prompt?: string;
  /** Width by height. */
  ratio?: "1/1" | "4/3" | "3/4" | "16/9" | "9/16";
  /** Id of the chosen image. */
  value?: string;
  /** Makes the finished images buttons, to choose one to go on with. */
  onValueChange?: (id: string) => void;
  /** Shows Download on every finished image. */
  onDownload?: (image: GeneratedImage) => void;
  /** Shows Try again on an image that failed. */
  onRetry?: (image: GeneratedImage) => void;
  labels?: Partial<typeof LABELS>;
};
