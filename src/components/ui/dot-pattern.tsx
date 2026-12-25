import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { fadeMask, type Fade } from "./fade-mask";

export type DotPatternProps = Omit<ComponentProps<"div">, "children"> & {
  /** From one dot to the next, in px. */
  gap?: number;
  /** How wide a dot is, in px. */
  size?: number;
  fade?: Fade;
  /** A band of light that passes over the dots. */
  shine?: boolean;
};

const dots = (color: string, size: number) => `radial-gradient(circle, ${color} ${size / 2}px, transparent ${size / 2 + 0.5}px)`;

/** A field of dots behind something. Its box needs `relative`; give the content on top `relative` too. */
export function DotPattern({ gap = 16, size = 2, fade = "edges", shine = false, className, style, ...props }: DotPatternProps) {
  const place = { backgroundSize: `${gap}px ${gap}px`, backgroundPosition: "center" };
  return (
    <div
      aria-hidden="true"
      data-slot="dot-pattern"
      className={cn("pointer-events-none absolute inset-0 text-line-strong", className)}
      style={{ maskImage: fadeMask(fade), ...style }}
      {...props}
    >
      <div className="absolute inset-0" style={{ ...place, backgroundImage: dots("currentColor", size) }} />
      {shine && (
        <div
          className="absolute inset-0 animate-dots motion-reduce:hidden"
          style={{
            ...place,
            backgroundImage: dots("var(--color-link)", size),
            maskImage: "linear-gradient(100deg, transparent 35%, #000 50%, transparent 65%)",
            maskSize: "200% 100%",
            animationDuration: "5s",
          }}
        />
      )}
    </div>
  );
}
