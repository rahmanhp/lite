/** @jsxImportSource preact */
import { type RefObject, useCallback, useEffect, useRef, useState } from "preact/compat";
import { cn } from "@/lib/cn";
import type { ComponentProps } from "@/lib/props";
import { isCalm, type TextTag } from "../effect-utils/effect-utils";
import { useInView } from "../effect-utils/preact";
import { LETTERS } from "./text-scramble";

export type TextScrambleProps = Omit<ComponentProps<"span">, "children" | "ref"> & {
  children: string;
  as?: TextTag;
  /** Starts when the text comes on the screen, or when the mouse is on it. A new text always starts it. */
  trigger?: "view" | "hover";
  /** Milliseconds until every letter is right. */
  duration?: number;
  /** The signs it picks from. */
  letters?: string;
};
/**
 * Text whose letters roll through random signs until they are right, from left to right. Every letter keeps its own
 * width, so nothing around it moves.
 */
export function TextScramble({ children, as: Tag = "span", trigger = "view", duration = 900, letters = LETTERS, className, onPointerEnter, ...props }: TextScrambleProps) {
  const ref = useRef<HTMLElement>(null);
  const seen = useInView(ref);
  const [rolling, setRolling] = useState<string | null>(null);
  const frame = useRef(0);

  const roll = useCallback(() => {
    cancelAnimationFrame(frame.current);
    if (isCalm()) return;
    const start = performance.now();
    let last = 0;
    const step = (now: number) => {
      const done = Math.max(0, (now - start) / duration);
      if (done >= 1) return setRolling(null);
      if (now - last > 45) {
        last = now;
        const right = Math.floor(done * children.length);
        setRolling([...children].map((letter, i) => (i < right || /\s/.test(letter) ? letter : letters[Math.floor(Math.random() * letters.length)])).join(""));
      }
      frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }, [children, duration, letters]);

  const first = useRef(true);
  useEffect(() => {
    if (!seen) return;
    if (trigger === "view" || !first.current) roll();
    first.current = false;
    return () => cancelAnimationFrame(frame.current);
  }, [seen, trigger, roll]);

  // While a new text comes in, the old roll can be of another length.
  const shown = rolling && rolling.length === children.length ? rolling : null;
  // Words and the spaces between them, each with its place in the text, so that words never break.
  const parts = children.split(/(\s+)/).map((word, w, all) => ({ word, from: all.slice(0, w).join("").length }));
  return (
    <Tag
      ref={ref as RefObject<never>}
      data-slot="text-scramble"
      data-rolling={shown !== null || undefined}
      className={cn(className)}
      onPointerEnter={(event: React.PointerEvent<never>) => {
        onPointerEnter?.(event);
        if (trigger === "hover") roll();
      }}
      {...props}
    >
      <span className="sr-only">{children}</span>
      <span aria-hidden="true">
        {parts.map(({ word, from }, w) => {
          if (/^\s*$/.test(word)) return word;
          return (
            <span key={w} className="inline-block whitespace-nowrap">
              {[...word].map((letter, i) => {
                const now = shown?.[from + i] ?? letter;
                return (
                  <span key={i} className="relative inline-block">
                    <span className={cn(now !== letter && "invisible")}>{letter}</span>
                    {now !== letter && <span className="absolute inset-0 flex justify-center text-fg-muted">{now}</span>}
                  </span>
                );
              })}
            </span>
          );
        })}
      </span>
    </Tag>
  );
}
