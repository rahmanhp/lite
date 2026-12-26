/** @jsxImportSource preact */
import type { CSSProperties } from "preact/compat";
import { cn } from "@/lib/cn";
import type { ComponentProps } from "@/lib/props";
import { DIGITS } from "./rolling-number";

export type RollingNumberProps = Omit<ComponentProps<"span">, "children"> & {
  value: number;
  /** How the number is written: `{ style: "currency", currency: "USD" }`, `{ notation: "compact" }`… */
  format?: Intl.NumberFormatOptions;
  locale?: string;
  prefix?: string;
  suffix?: string;
};
/**
 * A number whose digits roll to the new value when it changes. Screen readers get the number as plain text. Its size and
 * color come from the text around it.
 */
export function RollingNumber({ value, format, locale = "en-US", prefix = "", suffix = "", className, ...props }: RollingNumberProps) {
  const text = `${prefix}${new Intl.NumberFormat(locale, format).format(value)}${suffix}`;
  const chars = Array.from(text);
  return (
    <span data-slot="rolling-number" className={cn("inline-flex tabular-nums", className)} {...props}>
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
