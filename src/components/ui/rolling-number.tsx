"use client";

import { type ComponentProps, type CSSProperties, useLayoutEffect, useRef } from "react";
import { cn } from "@/lib/cn";

export type RollingNumberProps = Omit<ComponentProps<"span">, "children"> & {
  value: number;
  /** How the number is written: `{ style: "currency", currency: "USD" }`, `{ notation: "compact" }`… */
  format?: Intl.NumberFormatOptions;
  locale?: string;
  prefix?: string;
  suffix?: string;
};

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

/** The digits by their place, counted from the end. */
const places = (chars: string[]) =>
  Object.fromEntries(chars.flatMap((char, i) => (DIGITS.includes(char) ? [[chars.length - i, DIGITS.indexOf(char)]] : []))) as Record<number, number | undefined>;

/**
 * A number whose digits roll to the new value when it changes. Screen readers get the number as plain text. Its size and
 * color come from the text around it.
 */
export function RollingNumber({ value, format, locale = "en-US", prefix = "", suffix = "", className, ...props }: RollingNumberProps) {
  const text = `${prefix}${new Intl.NumberFormat(locale, format).format(value)}${suffix}`;
  const chars = Array.from(text);
  // A row that also changes places can be taken out of the page and put back, which would end the roll before it starts. So
  // the digits go back to where they were, and turn from there.
  const root = useRef<HTMLSpanElement>(null);
  const before = useRef(places(chars));
  useLayoutEffect(() => {
    const now = Array.from(text);
    const [from, to] = [before.current, places(now)];
    before.current = to;
    const turn = (at: typeof to) => {
      for (const [i, part] of [...(root.current?.children ?? [])].slice(1).entries()) {
        const place = now.length - i;
        const [old, digit] = [from[place], at[place]];
        if (old === undefined || digit === undefined || to[place] === undefined || old === to[place]) continue;
        (part.lastElementChild as HTMLElement).style.transform = `translateY(${digit * -10}%)`;
      }
    };
    turn(from);
    root.current?.getBoundingClientRect();
    turn(to);
  }, [text]);
  return (
    <span ref={root} data-slot="rolling-number" className={cn("inline-flex tabular-nums", className)} {...props}>
      <span className="sr-only">{text}</span>
      {chars.map((char, i) => {
        // Keys count from the end, so the ones stay the ones when the number gets longer.
        const place = chars.length - i;
        const digit = DIGITS.indexOf(char);
        if (digit < 0)
          return (
            <span key={`${place}-${char}`} aria-hidden="true" className="animate-fade-in whitespace-pre">
              {char}
            </span>
          );
        return (
          <span key={place} aria-hidden="true" className="relative inline-block animate-fade-in overflow-hidden [overflow-clip-margin:0.1em]">
            <span className="invisible">{char}</span>
            <span
              className="absolute inset-x-0 top-0 flex flex-col transition-transform duration-(--duration-slowest) ease-out"
              style={{ transform: `translateY(${digit * -10}%)`, transitionDelay: `${Math.min(place, 6) * 20}ms` } as CSSProperties}
            >
              {DIGITS.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}
