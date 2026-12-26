/** @jsxImportSource preact */
import { Children, isValidElement, useEffect, useRef, useState } from "preact/compat";
import { cn } from "@/lib/cn";
import type { ComponentProps } from "@/lib/props";
import { useCalm, useInView } from "../effect-utils/preact";

export type AnimatedListProps = Omit<ComponentProps<"ul">, "ref"> & {
  /** Milliseconds between two items. Leave it out to show what is there, and only move in new ones. */
  interval?: number;
  /** New items come in at the top, or at the bottom. */
  from?: "top" | "bottom";
};
/**
 * A list whose items come in one after the other and push the rest away, such as notes or orders. Give each child a
 * `key`: a child you add later moves in the same way.
 */
export function AnimatedList({ interval, from = "top", className, children, ...props }: AnimatedListProps) {
  const ref = useRef<HTMLUListElement>(null);
  const seen = useInView(ref);
  const calm = useCalm();
  const items = Children.toArray(children);
  const [count, setCount] = useState(1);
  const waiting = interval !== undefined && !calm && count < items.length;

  useEffect(() => {
    if (!seen || !waiting) return;
    const timer = setTimeout(() => setCount((n) => n + 1), interval);
    return () => clearTimeout(timer);
  }, [seen, waiting, count, interval]);

  const shown = waiting ? items.slice(0, count) : items;
  return (
    <ul ref={ref} data-slot="animated-list" className={cn("flex w-full list-none flex-col", className)} {...props}>
      {(from === "top" ? [...shown].reverse() : shown).map((child, i) => (
        <li key={isValidElement(child) ? child.key : i} className="grid origin-top animate-row-in grid-rows-[1fr]">
          {/* The space between items is in here, so it opens together with the item. */}
          <div className="min-h-0 overflow-hidden px-1 py-1">{child}</div>
        </li>
      ))}
    </ul>
  );
}
