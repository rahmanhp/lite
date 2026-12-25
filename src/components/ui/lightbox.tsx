"use client";

import { CancelStrokeIcon, ChevronLeftStrokeIcon, ChevronRightStrokeIcon, MagnifyingMinusStrokeIcon, MagnifyingPlusStrokeIcon } from "@liteds/icons-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "@/lib/cn";
import { iconButtonVariants } from "./icon-button";
import { fill } from "./input-utils";

const LABELS = {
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
  onIndexChange: (index: number | null) => void;
  /** The strip of small pictures at the bottom. */
  thumbnails?: boolean;
  labels?: Partial<typeof LABELS>;
};

/** How far a finger has to go, in pixels, to turn to the next picture. */
const SWIPE = 56;

/**
 * Pictures over the whole window. The arrow keys or a swipe turn to the next one, a double press zooms in, and Escape
 * goes back to the page.
 */
export function Lightbox({ images, index, onIndexChange, thumbnails = true, labels, ...props }: LightboxProps) {
  const l = { ...LABELS, ...labels };
  const [zoom, setZoom] = useState(false);
  // Where the zoomed picture sits, in pixels from the middle, and how far a swipe has gone.
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const start = useRef({ x: 0, y: 0, from: { x: 0, y: 0 } });
  const opener = useRef<HTMLElement | null>(null);
  // The last picture stays while the viewer fades out.
  const [last, setLast] = useState(index ?? 0);
  if (index !== null && index !== last) setLast(index);
  const at = Math.min(index ?? last, images.length - 1);
  const image = images[at];
  const many = images.length > 1;

  const reset = () => {
    setZoom(false);
    setOffset({ x: 0, y: 0 });
  };
  const show = (next: number) => {
    reset();
    onIndexChange((next + images.length) % images.length);
  };
  const toggleZoom = () => {
    setOffset({ x: 0, y: 0 });
    setZoom(!zoom);
  };
  const close = () => {
    reset();
    onIndexChange(null);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (many && event.key === "ArrowRight") show(at + 1);
    else if (many && event.key === "ArrowLeft") show(at - 1);
    else if (event.key === "+" || event.key === "=") setZoom(true);
    else if (event.key === "-") reset();
  };
  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    start.current = { x: event.clientX, y: event.clientY, from: offset };
    setDragging(true);
  };
  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (!dragging) return;
    const { x, y, from } = start.current;
    const box = event.currentTarget.getBoundingClientRect();
    const limit = (value: number, size: number) => Math.max(-size / 2, Math.min(size / 2, value));
    if (zoom) setOffset({ x: limit(from.x + event.clientX - x, box.width), y: limit(from.y + event.clientY - y, box.height) });
    else if (many) setOffset({ x: event.clientX - x, y: 0 });
  };
  const onPointerUp = () => {
    if (!dragging) return;
    setDragging(false);
    if (zoom) return;
    if (offset.x > SWIPE) show(at - 1);
    else if (offset.x < -SWIPE) show(at + 1);
    else setOffset({ x: 0, y: 0 });
  };

  if (!image) return null;
  const arrow = cn(
    iconButtonVariants({ variant: "secondary", size: "lg" }),
    "absolute top-1/2 z-10 -translate-y-1/2 rounded-full shadow-md max-sm:hidden",
  );
  return (
    <DialogPrimitive.Root open={index !== null} onOpenChange={(open) => !open && close()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Content
          data-slot="lightbox"
          aria-describedby={undefined}
          onKeyDown={onKeyDown}
          onOpenAutoFocus={() => {
            opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            opener.current?.focus();
          }}
          className="fixed inset-0 z-50 flex flex-col bg-bg text-fg outline-none data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in"
          {...props}
        >
          <div className="flex h-14 shrink-0 items-center gap-1 px-3 sm:px-4">
            <DialogPrimitive.Title className="sr-only">{l.viewer}</DialogPrimitive.Title>
            <p aria-live="polite" className="flex-1 text-small text-fg-muted tabular-nums">
              {many && fill(l.counter, { index: at + 1, total: images.length })}
              <span className="sr-only"> {image.alt}</span>
            </p>
            <button
              type="button"
              aria-label={zoom ? l.zoomOut : l.zoomIn}
              onClick={toggleZoom}
              className={iconButtonVariants({ variant: "ghost" })}
            >
              {zoom ? <MagnifyingMinusStrokeIcon aria-hidden="true" /> : <MagnifyingPlusStrokeIcon aria-hidden="true" />}
            </button>
            <DialogPrimitive.Close aria-label={l.close} className={iconButtonVariants({ variant: "ghost" })}>
              <CancelStrokeIcon aria-hidden="true" />
            </DialogPrimitive.Close>
          </div>
          <div className="relative min-h-0 flex-1 overflow-hidden">
            {many && (
              <button type="button" aria-label={l.previous} onClick={() => show(at - 1)} className={cn(arrow, "left-4")}>
                <ChevronLeftStrokeIcon aria-hidden="true" />
              </button>
            )}
            <div
              className={cn(
                "flex size-full touch-none items-center justify-center p-4 select-none sm:px-20",
                zoom ? (dragging ? "cursor-grabbing" : "cursor-grab") : "cursor-zoom-in",
              )}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onDoubleClick={toggleZoom}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- a plain image, so the component works outside Next.js too */}
              <img
                key={at}
                src={image.src}
                alt={image.alt}
                draggable={false}
                style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom ? 2 : 1})` }}
                className={cn(
                  "max-h-full max-w-full animate-fade-in rounded-md object-contain",
                  !dragging && "transition-transform duration-(--duration-slow) ease-out",
                )}
              />
            </div>
            {many && (
              <button type="button" aria-label={l.next} onClick={() => show(at + 1)} className={cn(arrow, "right-4")}>
                <ChevronRightStrokeIcon aria-hidden="true" />
              </button>
            )}
          </div>
          {image.caption && <p className="shrink-0 px-4 py-3 text-center text-small text-fg-muted">{image.caption}</p>}
          {many && thumbnails && (
            <div className="flex shrink-0 gap-2 overflow-x-auto p-4 pt-2 [justify-content:safe_center]">
              {images.map((one, i) => (
                <button
                  key={one.src}
                  type="button"
                  aria-label={fill(l.show, { index: i + 1, alt: one.alt })}
                  aria-current={i === at ? "true" : undefined}
                  onClick={() => show(i)}
                  className={cn(
                    "size-14 shrink-0 cursor-pointer overflow-hidden rounded-md border-2 border-transparent opacity-60 transition-opacity hover:opacity-100",
                    i === at && "border-link opacity-100",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- see above */}
                  <img src={one.thumbnail ?? one.src} alt="" className="size-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
