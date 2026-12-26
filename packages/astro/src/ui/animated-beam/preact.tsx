/** @jsxImportSource preact */
import { type CSSProperties, type RefObject, useEffect, useState } from "preact/compat";
import { cn } from "@/lib/cn";
import type { ComponentProps } from "@/lib/props";

/** An element, or a selector such as `#files`. */
type Place = RefObject<HTMLElement | null> | string;
const find = (place: Place) => (typeof place === "string" ? document.querySelector<HTMLElement>(place) : place.current);
export type AnimatedBeamProps = Omit<ComponentProps<"svg">, "from" | "to" | "children"> & {
  /** The box around both ends. It needs `relative`. */
  container: Place;
  from: Place;
  to: Place;
  /** How far the line bends, in px. Negative bends it down. */
  curve?: number;
  /** Seconds for one trip of the light. */
  duration?: number;
  /** Seconds before the first trip. */
  delay?: number;
  /** The light goes from `to` back to `from`. */
  reverse?: boolean;
};
/** A line between two things on the page, with light that runs along it. It follows them when the page changes size. */
export function AnimatedBeam({ container, from, to, curve = 0, duration = 3, delay = 0, reverse = false, className, style, ...props }: AnimatedBeamProps) {
  const [line, setLine] = useState("");

  useEffect(() => {
    const box = find(container);
    const [a, b] = [find(from), find(to)];
    if (!box || !a || !b) return;
    const measure = () => {
      const base = box.getBoundingClientRect();
      const center = (element: HTMLElement) => {
        const r = element.getBoundingClientRect();
        return [r.left - base.left - box.clientLeft + r.width / 2, r.top - base.top - box.clientTop + r.height / 2].map((n) => Math.round(n * 10) / 10);
      };
      const [[x1, y1], [x2, y2]] = [center(a), center(b)];
      setLine(`M ${x1},${y1} Q ${(x1 + x2) / 2},${(y1 + y2) / 2 - curve} ${x2},${y2}`);
    };
    const frame = requestAnimationFrame(measure);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    for (const element of [box, a, b]) observer?.observe(element);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, [container, from, to, curve]);

  const light = "animate-beam fill-none [animation-fill-mode:backwards]";
  const move: CSSProperties = { animationDelay: `${delay}s`, animationDirection: reverse ? "reverse" : undefined };
  return (
    <svg
      aria-hidden="true"
      data-slot="animated-beam"
      className={cn("pointer-events-none absolute inset-0 size-full overflow-visible text-link", className)}
      style={{ "--effect-duration": `${duration}s`, ...style } as CSSProperties}
      {...props}
    >
      {line && (
        <>
          <path d={line} strokeWidth={1.5} className="fill-none stroke-line" />
          {/* A long soft tail and a short bright head. Outside its trip the light stands before the start of the line. */}
          <path d={line} pathLength={1} strokeWidth={2} strokeDasharray="0.3 2" strokeDashoffset={0.3} stroke="currentColor" opacity={0.35} className={light} style={move} />
          <path d={line} pathLength={1} strokeWidth={2} strokeDasharray="0 0.1 0.12 2" strokeDashoffset={0.3} stroke="currentColor" className={light} style={move} />
        </>
      )}
    </svg>
  );
}
