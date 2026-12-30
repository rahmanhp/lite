"use client";

import { type ComponentProps, type CSSProperties, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { isCalm, useInView } from "@/components/ui/effect-utils";
import { cn } from "@/lib/cn";

/** The motion of the site itself. All of it stops when someone asks their device for less motion. */

/** The easing of a move that the browser runs from code, with the values of the motion tokens. */
const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const milliseconds = (name: string) => parseFloat(token(name)) * (token(name).endsWith("ms") ? 1 : 1000) || 0;

export function move(element: HTMLElement, from: Keyframe, to: Keyframe) {
  if (isCalm() || !element.animate) return;
  element.animate([from, to], { duration: milliseconds("--duration-slow"), easing: token("--ease-out") || "ease-out" });
}

/** Where the mark of each row was last. A row with a name keeps it when the page changes, so the platform tabs slide too. */
const named = new Map<string, DOMRect>();
const rows = new WeakMap<Element, DOMRect>();

/**
 * The background of the selected item in a row of tabs. Put it inside that item, inside a `data-slide` container: when
 * another item is selected it slides there from the one before.
 */
export function SlidingMark({ group, className }: { group?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const mark = ref.current;
    const row = mark?.closest("[data-slide]");
    if (!mark || !row) return;
    const [box, outer] = [mark.getBoundingClientRect(), row.getBoundingClientRect()];
    const now = new DOMRect(box.x - outer.x, box.y - outer.y, box.width, box.height);
    const from = group ? named.get(group) : rows.get(row);
    if (group) named.set(group, now);
    else rows.set(row, now);
    // A hidden row has no size.
    if (!from || !from.width || !now.width || (from.x === now.x && from.y === now.y)) return;
    move(mark, { transform: `translate(${from.x - now.x}px, ${from.y - now.y}px)`, width: `${from.width}px`, height: `${from.height}px` }, { transform: "none", width: `${now.width}px`, height: `${now.height}px` });
  }, [group]);
  return <span ref={ref} aria-hidden="true" className={cn("absolute top-0 left-0 -z-10 size-full rounded-[inherit]", className)} />;
}

type CollapseProps = ComponentProps<"div"> & { open: boolean; /** Off for what opens by itself: on page load, by search, by a new page. */ moves: boolean };

/** Opens and closes its content softly. A closed one holds nothing, so long lists stay out of the HTML. */
export function Collapse({ open, moves, className, children, ...props }: CollapseProps) {
  const [kept, setKept] = useState(open);
  if (open && !kept) setKept(true);
  useEffect(() => {
    if (open || !kept) return;
    const timer = setTimeout(() => setKept(false), moves && !isCalm() ? milliseconds("--duration-slow") : 0);
    return () => clearTimeout(timer);
  }, [open, kept, moves]);
  const shown = open || (kept && moves);
  return (
    <div
      hidden={!shown}
      inert={!open}
      className={cn(shown && "grid", open ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0", moves && "transition-[grid-template-rows,opacity] duration-slow ease-out starting:grid-rows-[0fr] starting:opacity-0")}
      {...props}
    >
      {/* The room at the sides keeps focus rings from being cut. */}
      <div className="-mx-1 min-h-0 overflow-hidden px-1">{shown && <div className={className}>{children}</div>}</div>
    </div>
  );
}

/** Brings a part of Home in the first time it gets on the screen. Until JavaScript runs, and without it, it is simply there. */
export function Reveal({ delay = 0, className, style, ...props }: ComponentProps<"div"> & { delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref);
  const [waits, setWaits] = useState(false);
  useEffect(() => {
    // Only what is still below the screen waits, so nothing that people already see goes away.
    if (!isCalm() && ref.current && ref.current.getBoundingClientRect().top > window.innerHeight) setWaits(true);
  }, []);
  return (
    <div
      ref={ref}
      data-reveal={waits && !seen ? "waits" : "shown"}
      className={cn(
        "transition-[opacity,translate] duration-(--duration-spring-gentle) ease-out focus-within:translate-none focus-within:opacity-100 print:translate-none print:opacity-100",
        waits && !seen && "translate-y-6 opacity-0",
        className,
      )}
      style={{ transitionDelay: seen ? `${delay}ms` : undefined, ...style } as CSSProperties}
      {...props}
    />
  );
}

const COUNT = 1200;

/** A number of Home that counts up from 0 once it is on the screen. Screen readers and the HTML have the real one. */
export function CountUp({ children }: { children: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref);
  const [now, setNow] = useState(children);
  useEffect(() => {
    if (!seen || isCalm()) return;
    const [, before, digits, after] = /^(\D*)([\d,.]+)(.*)$/.exec(children) ?? [];
    if (!digits) return;
    const end = Number(digits.replace(/,/g, ""));
    let frame = 0;
    let start = 0;
    const step = (time: number) => {
      start ||= time;
      const part = Math.min(1, (time - start) / COUNT);
      setNow(part === 1 ? children : `${before}${Math.round(end * (1 - (1 - part) ** 3)).toLocaleString("en-US")}${after}`);
      if (part < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [seen, children]);
  return (
    <span ref={ref}>
      <span className="sr-only">{children}</span>
      <span aria-hidden="true" className={cn(now !== children && "tabular-nums")}>
        {now}
      </span>
    </span>
  );
}

/** Around "On this page": one line that slides to the current section, in place of the one of each link. */
export function SlidingNav({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [bar, setBar] = useState<{ top: number; left: number; height: number } | null>(null);
  useEffect(() => {
    const own = ref.current;
    if (!own) return;
    const measure = () => {
      const current = own.querySelector("[aria-current=location]");
      const [outer, inner] = [own.getBoundingClientRect(), current?.getBoundingClientRect()];
      setBar(inner?.height ? { top: inner.top - outer.top, left: inner.left - outer.left, height: inner.height } : null);
    };
    const marks = new MutationObserver(measure);
    marks.observe(own, { subtree: true, attributeFilter: ["aria-current"] });
    const size = new ResizeObserver(measure);
    size.observe(own);
    return () => {
      marks.disconnect();
      size.disconnect();
    };
  }, []);
  return (
    <div ref={ref} className={cn("relative", bar && "[&_a]:border-transparent!")}>
      {children}
      {bar && <span aria-hidden="true" data-slot="page-nav-mark" className="absolute w-px bg-fg transition-[top,height] duration-normal ease-out" style={bar} />}
    </div>
  );
}
