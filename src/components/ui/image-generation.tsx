"use client";

import { ArrowClockwiseStrokeIcon, CheckStrokeIcon, DownloadSimpleStrokeIcon, WarningCircleStrokeIcon } from "@liteds/icons-react";
import { useState, type ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { IconButton } from "./icon-button";

const LABELS = {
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

export type ImageGenerationProps = Omit<ComponentProps<"figure">, "children"> & {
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

function Picture({ image, waiting }: { image: GeneratedImage; waiting: boolean }) {
  const [loaded, setLoaded] = useState<string>();
  if (!image.src) return null;
  const left = waiting ? 1 - (image.progress ?? 0) / 100 : 0;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- a fresh image (blob or data URL), in any framework
    <img
      // An image from the cache is complete before React listens.
      ref={(el) => {
        if (el?.complete && el.naturalWidth > 0 && loaded !== image.src) setLoaded(image.src);
      }}
      src={image.src}
      alt={waiting ? "" : image.alt}
      onLoad={() => setLoaded(image.src)}
      style={{ filter: `blur(${(left * 1.5).toFixed(2)}rem)`, transform: `scale(${(1 + left * 0.15).toFixed(3)})` }}
      className={cn(
        "absolute inset-0 size-full object-cover transition-[filter,transform,opacity] duration-(--duration-slowest)",
        loaded !== image.src && "opacity-0",
      )}
    />
  );
}

/**
 * Images while they are made and after. The room for each one is there from the start, so nothing jumps; a field of
 * dots moves while it waits, then the picture comes up from a blur. One image, or two to four to choose from.
 */
export function ImageGeneration({
  images,
  prompt,
  ratio = "1/1",
  value,
  onValueChange,
  onDownload,
  onRetry,
  labels,
  className,
  ...props
}: ImageGenerationProps) {
  const l = { ...LABELS, ...labels };
  const done = images.filter((image) => (image.status ?? "done") === "done").length;
  const busy = images.some((image) => image.status === "waiting" || image.status === "creating");
  return (
    <figure
      data-slot="image-generation"
      aria-label={prompt ?? l.images}
      aria-busy={busy || undefined}
      className={cn("flex w-full flex-col gap-3 text-left", className)}
      {...props}
    >
      <ul role="list" className={cn("grid gap-2", images.length > 1 && "grid-cols-2")}>
        {images.map((image) => {
          const status = image.status ?? "done";
          const waiting = status === "waiting" || status === "creating";
          const chosen = value === image.id;
          return (
            <li
              key={image.id}
              data-status={status}
              style={{ aspectRatio: ratio }}
              className={cn(
                "group relative overflow-hidden rounded-lg bg-muted transition-shadow",
                chosen && "ring-2 ring-ring ring-offset-2 ring-offset-bg",
              )}
            >
              {waiting && <span aria-hidden="true" className="absolute inset-0 animate-dots bg-dots" />}
              {status !== "error" && <Picture image={image} waiting={waiting} />}
              {waiting && (
                <span className="absolute bottom-2 left-2 rounded-full bg-bg px-2 py-0.5 text-caption font-medium text-fg tabular-nums shadow-sm">
                  {status === "waiting" ? l.waiting : l.creating(image.progress)}
                </span>
              )}
              {status === "error" && (
                <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-3 text-center">
                  <span className="flex flex-col items-center gap-1.5 text-caption text-danger">
                    <WarningCircleStrokeIcon aria-hidden="true" className="size-5" />
                    {l.error}
                  </span>
                  {onRetry && (
                    <Button size="sm" variant="secondary" onClick={() => onRetry(image)}>
                      <ArrowClockwiseStrokeIcon aria-hidden="true" />
                      {l.retry}
                    </Button>
                  )}
                </span>
              )}
              {status === "done" && onValueChange && (
                <button
                  type="button"
                  aria-pressed={chosen}
                  aria-label={l.select(image.alt)}
                  onClick={() => onValueChange(image.id)}
                  className="absolute inset-0 cursor-pointer rounded-lg focus-visible:-outline-offset-2"
                >
                  {chosen && (
                    <span className="absolute top-2 left-2 flex size-6 animate-spring-in items-center justify-center rounded-full bg-primary text-primary-fg">
                      <CheckStrokeIcon aria-hidden="true" className="size-3.5" />
                    </span>
                  )}
                </button>
              )}
              {status === "done" && onDownload && (
                <IconButton
                  size="sm"
                  variant="secondary"
                  aria-label={l.download(image.alt)}
                  onClick={() => onDownload(image)}
                  className="absolute top-2 right-2 border-transparent opacity-0 shadow-sm transition-opacity group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
                >
                  <DownloadSimpleStrokeIcon />
                </IconButton>
              )}
            </li>
          );
        })}
      </ul>
      {prompt && <figcaption className="text-caption text-fg-muted">{prompt}</figcaption>}
      <span role="status" className="sr-only">
        {busy ? l.creating() : done > 0 ? l.ready(done) : ""}
      </span>
    </figure>
  );
}
