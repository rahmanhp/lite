"use client";

import { CaretLeftRightStrokeIcon } from "@liteds/icons-react";
import { useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { fill } from "./input-utils";

const LABELS = { slider: "Compare the images", before: "Before", after: "After", value: "{value}% {before}" };

export type ImageCompareProps = Omit<ComponentProps<"div">, "children"> & {
  /** The first image, on the left: an `<img>` with an `alt`, or anything of the same size. */
  before: ReactNode;
  after: ReactNode;
  /** Where the line starts, from 0 to 100. */
  defaultPosition?: number;
  /** The names of the two sides, in the corners. */
  tags?: boolean;
  labels?: Partial<typeof LABELS>;
};

const LAYER = "absolute inset-0 [&>*]:size-full [&>img]:pointer-events-none [&>img]:object-cover";
const TAG = "absolute top-3 rounded-sm bg-material-scrim px-2 py-1 text-caption font-medium text-(--liteds-white) transition-opacity";

/** Two versions of one picture on top of each other, with a line people drag to see more of one or the other. */
export function ImageCompare({ before, after, defaultPosition = 50, tags = true, labels, className, ...props }: ImageCompareProps) {
  const l = { ...LABELS, ...labels };
  const [at, setAt] = useState(defaultPosition);
  return (
    <div
      data-slot="image-compare"
      className={cn(
        "relative aspect-16/9 w-full overflow-hidden rounded-lg bg-muted select-none has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring",
        className,
      )}
      {...props}
    >
      <div className={LAYER}>{after}</div>
      <div className={LAYER} style={{ clipPath: `inset(0 ${100 - at}% 0 0)` }}>
        {before}
      </div>
      {tags && (
        <div aria-hidden="true">
          <span className={cn(TAG, "left-3", at < 15 && "opacity-0")}>{l.before}</span>
          <span className={cn(TAG, "right-3", at > 85 && "opacity-0")}>{l.after}</span>
        </div>
      )}
      <span aria-hidden="true" className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-(--liteds-white) shadow-md" style={{ left: `${at}%` }}>
        <span className="absolute top-1/2 left-1/2 flex size-9 -translate-1/2 items-center justify-center rounded-full bg-(--liteds-white) text-(--liteds-neutral-900) shadow-md">
          <CaretLeftRightStrokeIcon className="size-4.5" />
        </span>
      </span>
      {/* A native slider over the whole picture: mouse, touch and keys work, and a finger can still scroll the page. */}
      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={at}
        aria-label={l.slider}
        aria-valuetext={fill(l.value, { value: at, before: l.before })}
        onChange={(event) => setAt(Number(event.target.value))}
        className="absolute inset-0 m-0 size-full cursor-ew-resize touch-pan-y appearance-none opacity-0 [&::-moz-range-thumb]:size-0 [&::-webkit-slider-thumb]:size-px [&::-webkit-slider-thumb]:appearance-none"
      />
    </div>
  );
}
