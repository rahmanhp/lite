"use client";

import { MagnifyingMinusStrokeIcon, MagnifyingPlusStrokeIcon } from "@liteds/icons-react";
import { useEffect, useRef, useState, type ComponentProps, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "@/lib/cn";
import { Slider } from "./slider";

const LABELS = {
  picture: "Picture to crop. Drag it, or move it with the arrow keys.",
  zoom: "Zoom",
};

/** The part of the picture inside the frame, in pixels of the picture itself. */
export type CropArea = { x: number; y: number; width: number; height: number };

export type ImageCropperProps = Omit<ComponentProps<"div">, "children"> & {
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

type View = { x: number; y: number; zoom: number };

/** The crop for a view: its middle (0 to 1 of the picture) and its zoom, kept inside the picture. */
function areaOf(size: { width: number; height: number }, aspect: number, view: View): CropArea {
  const width = Math.min(size.width, size.height * aspect) / view.zoom;
  const height = width / aspect;
  const keep = (middle: number, full: number, part: number) => Math.max(0, Math.min(full - part, middle * full - part / 2));
  return { x: keep(view.x, size.width, width), y: keep(view.y, size.height, height), width, height };
}

/**
 * Chooses the part of a picture to use. The frame stays and the picture moves under it: drag it, zoom with the slider,
 * the wheel or two fingers. The picture always fills the frame.
 */
export function ImageCropper({ src, aspect = 1, round = false, maxZoom = 4, onCropChange, labels, className, ...props }: ImageCropperProps) {
  const l = { ...LABELS, ...labels };
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const [view, setView] = useState<View>({ x: 0.5, y: 0.5, zoom: 1 });
  const [moving, setMoving] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const picture = useRef<HTMLImageElement>(null);
  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const area = size && areaOf(size, aspect, view);

  const report = useRef(onCropChange);
  useEffect(() => {
    report.current = onCropChange;
  });
  useEffect(() => {
    if (size) report.current?.(areaOf(size, aspect, view));
  }, [size, aspect, view]);

  // A picture that came with the page may have loaded before React was ready.
  const load = () => {
    const image = picture.current;
    if (image?.naturalWidth) setSize({ width: image.naturalWidth, height: image.naturalHeight });
  };
  useEffect(() => {
    if (picture.current?.complete) load();
  }, []);

  const zoomTo = (zoom: number) => setView((now) => ({ ...now, zoom: Math.max(1, Math.min(maxZoom, zoom)) }));
  /** Moves the picture by pixels on the screen. */
  const move = (dx: number, dy: number) => {
    const width = frame.current?.offsetWidth;
    if (!size || !width) return;
    setView((now) => {
      const from = areaOf(size, aspect, now);
      const scale = from.width / width;
      const next = areaOf(size, aspect, {
        ...now,
        x: (from.x + from.width / 2 - dx * scale) / size.width,
        y: (from.y + from.height / 2 - dy * scale) / size.height,
      });
      return { ...now, x: (next.x + next.width / 2) / size.width, y: (next.y + next.height / 2) / size.height };
    });
  };

  // React listens to the wheel passively, so the page would scroll as well.
  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      setView((now) => ({ ...now, zoom: Math.max(1, Math.min(maxZoom, now.zoom * Math.exp(-event.deltaY / 400))) }));
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, [maxZoom]);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture?.(event.pointerId);
    fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    setMoving(true);
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const before = fingers.current.get(event.pointerId);
    if (!before) return;
    const now = { x: event.clientX, y: event.clientY };
    const other = [...fingers.current].find(([id]) => id !== event.pointerId)?.[1];
    fingers.current.set(event.pointerId, now);
    if (!other) return move(now.x - before.x, now.y - before.y);
    const apart = (point: { x: number; y: number }) => Math.hypot(point.x - other.x, point.y - other.y) || 1;
    zoomTo((view.zoom * apart(now)) / apart(before));
  };
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    fingers.current.delete(event.pointerId);
    setMoving(fingers.current.size > 0);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const step = event.shiftKey ? 40 : 10;
    const keys: Record<string, () => void> = {
      ArrowLeft: () => move(-step, 0),
      ArrowRight: () => move(step, 0),
      ArrowUp: () => move(0, -step),
      ArrowDown: () => move(0, step),
      "+": () => zoomTo(view.zoom + 0.1),
      "=": () => zoomTo(view.zoom + 0.1),
      "-": () => zoomTo(view.zoom - 0.1),
    };
    if (!keys[event.key]) return;
    event.preventDefault();
    keys[event.key]();
  };

  return (
    <div data-slot="image-cropper" className={cn("flex w-full flex-col gap-4", className)} {...props}>
      <div
        ref={stage}
        role="group"
        aria-label={l.picture}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
        className={cn(
          "relative flex h-72 touch-none items-center justify-center overflow-hidden rounded-lg border border-line bg-muted p-6 select-none",
          moving ? "cursor-grabbing" : "cursor-grab",
        )}
      >
        <div ref={frame} className="relative" style={{ aspectRatio: aspect, width: `min(100%, calc(15rem * ${aspect}))` }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- the picture people just chose, often a blob: address */}
          <img
            ref={picture}
            src={src}
            alt=""
            draggable={false}
            onLoad={load}
            className={cn("absolute max-w-none", !area && "invisible")}
            style={
              area && size
                ? {
                    width: `${(size.width / area.width) * 100}%`,
                    height: `${(size.height / area.height) * 100}%`,
                    left: `${(-area.x / area.width) * 100}%`,
                    top: `${(-area.y / area.height) * 100}%`,
                  }
                : undefined
            }
          />
          <div
            aria-hidden="true"
            className={cn(
              "absolute inset-0 grid grid-cols-3 overflow-hidden shadow-[0_0_0_200vmax_var(--color-material-scrim)] outline-2 outline-primary-fg",
              round ? "rounded-full" : "rounded-sm",
            )}
          >
            {/* Lines in thirds while the picture moves, to line things up. */}
            {Array.from({ length: 9 }, (_, i) => (
              <span
                key={i}
                className={cn(
                  "border-primary-fg/60 transition-opacity",
                  i % 3 < 2 && "border-r",
                  i < 6 && "border-b",
                  moving ? "opacity-100" : "opacity-0",
                )}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-3 text-fg-muted">
        <MagnifyingMinusStrokeIcon aria-hidden="true" className="size-4 shrink-0" />
        <Slider thumbLabels={[l.zoom]} min={1} max={maxZoom} step={0.01} value={[view.zoom]} onValueChange={([zoom]) => zoomTo(zoom)} />
        <MagnifyingPlusStrokeIcon aria-hidden="true" className="size-4 shrink-0" />
      </div>
    </div>
  );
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
