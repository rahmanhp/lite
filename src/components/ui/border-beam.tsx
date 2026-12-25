import type { ComponentProps, CSSProperties } from "react";
import { cn } from "@/lib/cn";

export type BorderBeamProps = Omit<ComponentProps<"span">, "children"> & {
  /** Seconds for one round. */
  duration?: number;
  /** How thick the light is, in px. */
  width?: number;
  /** How much of the border it covers, from 0 to 1. */
  length?: number;
  /** Seconds it is ahead, for a second beam in the same box. */
  offset?: number;
  reverse?: boolean;
};

/** Light that runs around the border of the box it is in. The box needs `relative` and its own rounded corners. */
export function BorderBeam({ duration = 6, width = 1.5, length = 0.25, offset = 0, reverse = false, className, style, ...props }: BorderBeamProps) {
  const start = Math.round((1 - length) * 100);
  return (
    <span
      aria-hidden="true"
      data-slot="border-beam"
      className={cn("pointer-events-none absolute -inset-px animate-border-beam rounded-[inherit] text-link", className)}
      style={
        {
          "--effect-duration": `${duration}s`,
          animationDelay: `${-offset}s`,
          animationDirection: reverse ? "reverse" : undefined,
          padding: width,
          backgroundImage: `conic-gradient(from var(--liteds-angle), transparent ${start}%, currentColor ${reverse ? start + 2 : 98}%, transparent)`,
          // Only the padding is left: everything inside it is cut out.
          mask: "linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)",
          ...style,
        } as CSSProperties
      }
      {...props}
    />
  );
}
