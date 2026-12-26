/** @jsxImportSource preact */
import { arrowUpStrokeIcon } from "@liteds/icons";
import { type RefObject, useEffect, useState } from "preact/compat";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";
import type { ComponentProps } from "@/lib/props";
import { LABELS, RADIUS, ROUND } from "./scroll-progress";

const ArrowUpStrokeIcon = createIcon(arrowUpStrokeIcon);

/** How far the page, or the scroll area in `target`, is scrolled: from 0 to 1. */
export function useScrollProgress(target?: RefObject<HTMLElement | null>) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const area = target ? target.current : document.documentElement;
    if (!area) return;
    const from: HTMLElement | Window = target ? area : window;
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const room = area.scrollHeight - area.clientHeight;
        setProgress(room > 0 ? Math.max(0, Math.min(1, area.scrollTop / room)) : 0);
      });
    };
    measure();
    from.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      from.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [target]);
  return progress;
}
export type ScrollProgressProps = Omit<ComponentProps<"div">, "children"> & {
  /** The area that scrolls. Leave it out for the page. */
  target?: RefObject<HTMLElement | null>;
  labels?: Partial<typeof LABELS>;
};
/** A thin line that grows while people read. It sticks to the top; use `className` for another place. */
export function ScrollProgress({ target, labels, className, ...props }: ScrollProgressProps) {
  const progress = useScrollProgress(target);
  return (
    <div
      data-slot="scroll-progress"
      role="progressbar"
      aria-label={labels?.progress ?? LABELS.progress}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress * 100)}
      className={cn("sticky top-0 z-40 h-0.75 w-full overflow-hidden", className)}
      {...props}
    >
      <div className="h-full origin-left bg-primary" style={{ transform: `scaleX(${progress})` }} />
    </div>
  );
}
export type ScrollToTopProps = Omit<ComponentProps<"button">, "children"> & {
  target?: RefObject<HTMLElement | null>;
  /** It shows once this share of the way is scrolled, from 0 to 1. */
  showAfter?: number;
  labels?: Partial<typeof LABELS>;
};
/** A round button that goes back to the top, with the progress as a ring around it. */
export function ScrollToTop({ target, showAfter = 0.1, labels, className, onClick, ...props }: ScrollToTopProps) {
  const progress = useScrollProgress(target);
  const shown = progress > showAfter;
  return (
    <button
      type="button"
      data-slot="scroll-to-top"
      aria-label={labels?.top ?? LABELS.top}
      inert={!shown}
      onClick={(event) => {
        onClick?.(event);
        (target?.current ?? window).scrollTo({ top: 0, behavior: "smooth" });
      }}
      className={cn(
        "relative inline-flex size-11 cursor-pointer items-center justify-center rounded-full bg-bg text-fg shadow-md transition-[opacity,scale,visibility,background-color] duration-(--duration-slow) ease-spring-snappy hover:bg-muted",
        !shown && "invisible scale-75 opacity-0",
        className,
      )}
      {...props}
    >
      <svg aria-hidden="true" viewBox="0 0 44 44" fill="none" strokeWidth={2} className="absolute inset-0 size-full -rotate-90">
        <circle cx={22} cy={22} r={RADIUS} className="stroke-line" />
        <circle
          cx={22}
          cy={22}
          r={RADIUS}
          strokeLinecap="round"
          strokeDasharray={ROUND}
          strokeDashoffset={ROUND * (1 - progress)}
          className="stroke-primary"
        />
      </svg>
      <ArrowUpStrokeIcon aria-hidden="true" className="size-5" />
    </button>
  );
}
