"use client";

import { ChevronLeftStrokeIcon, ChevronRightStrokeIcon } from "@liteds/icons-react";
import { Children, useEffect, useRef, useState, type ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { IconButton } from "./icon-button";
import { fill } from "./input-utils";

const LABELS = { previous: "Previous slide", next: "Next slide", slide: "{index} of {total}", go: "Go to slide {index}" };

export type CarouselProps = ComponentProps<"section"> & {
  /** What the slides are, such as "Photos of the room". */
  "aria-label": string;
  /** Slides next to each other where there is room. Narrow places always show one, with a bit of the next. */
  perView?: 1 | 2 | 3;
  /** Dots under the slides. */
  dots?: boolean;
  onSlideChange?: (index: number) => void;
  labels?: Partial<typeof LABELS>;
};

const WIDTHS = {
  1: "basis-full",
  2: "basis-[88%] @min-[36rem]:basis-[calc((100%-1rem)/2)]",
  3: "basis-[88%] @min-[36rem]:basis-[calc((100%-1rem)/2)] @min-[52rem]:basis-[calc((100%-2rem)/3)]",
};

/**
 * Slides in a row that people swipe, scroll or step through. It is a real scroll area, so a finger, a wheel and the arrow
 * keys all work, and it never moves by itself.
 */
export function Carousel({ perView = 1, dots = true, onSlideChange, labels, className, children, ...props }: CarouselProps) {
  const l = { ...LABELS, ...labels };
  const track = useRef<HTMLDivElement>(null);
  const slides = Children.toArray(children);
  const [at, setAt] = useState(0);
  // The places the track can stop at: fewer than the slides when several fit next to each other.
  const [stops, setStops] = useState(slides.length);
  const shown = useRef(0);

  const step = (box: HTMLElement) => {
    const [first, second] = box.children as unknown as HTMLElement[];
    return second ? second.offsetLeft - first.offsetLeft : box.clientWidth;
  };
  useEffect(() => {
    const box = track.current;
    if (!box) return;
    const measure = () => {
      if (box.clientWidth === 0) return;
      setStops(Math.max(1, Math.round((box.scrollWidth - box.clientWidth) / step(box)) + 1));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    measure();
    return () => observer.disconnect();
  }, [slides.length]);

  const go = (index: number) => {
    const box = track.current;
    box?.scrollTo({ left: index * step(box), behavior: "smooth" });
  };
  const current = Math.min(at, stops - 1);

  return (
    <section data-slot="carousel" aria-roledescription="carousel" className={cn("@container flex w-full flex-col gap-3", className)} {...props}>
      <div
        ref={track}
        role="group"
        aria-label={props["aria-label"]}
        tabIndex={0}
        onScroll={(event) => {
          const box = event.currentTarget;
          const end = box.scrollLeft + box.clientWidth >= box.scrollWidth - 2;
          const index = end ? stops - 1 : Math.min(stops - 1, Math.round(box.scrollLeft / step(box)));
          if (index === shown.current) return;
          shown.current = index;
          setAt(index);
          onSlideChange?.(index);
        }}
        className="flex snap-x snap-mandatory [scrollbar-width:none] gap-4 overflow-x-auto overscroll-x-contain rounded-lg"
      >
        {slides.map((slide, i) => (
          <div
            key={i}
            role="group"
            aria-roledescription="slide"
            aria-label={fill(l.slide, { index: i + 1, total: slides.length })}
            className={cn("min-w-0 shrink-0 grow-0 snap-start", WIDTHS[perView])}
          >
            {slide}
          </div>
        ))}
      </div>
      {stops > 1 && (
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 flex-wrap items-center">
            {dots &&
              Array.from({ length: stops }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={fill(l.go, { index: i + 1 })}
                  aria-current={i === current || undefined}
                  onClick={() => go(i)}
                  className="group/dot flex h-6 min-w-6 cursor-pointer items-center justify-center rounded-full"
                >
                  <span
                    className={cn(
                      "h-2 rounded-full transition-[width,background-color] duration-(--duration-slow)",
                      i === current ? "w-5 bg-primary" : "w-2 bg-line-strong group-hover/dot:bg-fg-muted",
                    )}
                  />
                </button>
              ))}
          </div>
          <div className="flex shrink-0 gap-2">
            <IconButton size="sm" variant="secondary" aria-label={l.previous} aria-disabled={current === 0} onClick={() => current > 0 && go(current - 1)}>
              <ChevronLeftStrokeIcon aria-hidden="true" />
            </IconButton>
            <IconButton size="sm" variant="secondary" aria-label={l.next} aria-disabled={current === stops - 1} onClick={() => current < stops - 1 && go(current + 1)}>
              <ChevronRightStrokeIcon aria-hidden="true" />
            </IconButton>
          </div>
        </div>
      )}
    </section>
  );
}
