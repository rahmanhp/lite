import { useId, type ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { fadeMask, type Fade } from "./fade-mask";

export type GridPatternProps = Omit<ComponentProps<"svg">, "children"> & {
  /** The side of a square, in px. */
  size?: number;
  /** Broken lines. */
  dashed?: boolean;
  /** Squares to fill, as [column, row] from the top left. */
  squares?: readonly (readonly [number, number])[];
  /** Lets the filled squares come and go, one after the other. */
  pulse?: boolean;
  fade?: Fade;
};

/** A grid of thin lines behind something. Its box needs `relative`; give the content on top `relative` too. */
export function GridPattern({ size = 40, dashed = false, squares = [], pulse = false, fade = "edges", className, style, ...props }: GridPatternProps) {
  const id = useId();
  return (
    <svg
      aria-hidden="true"
      data-slot="grid-pattern"
      className={cn("pointer-events-none absolute inset-0 size-full stroke-line", className)}
      style={{ maskImage: fadeMask(fade), ...style }}
      {...props}
    >
      <defs>
        <pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse" x={-0.5} y={-0.5}>
          <path d={`M.5 ${size}V.5H${size}`} fill="none" strokeDasharray={dashed ? "4 4" : undefined} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" strokeWidth={0} fill={`url(#${id})`} />
      {squares.map(([column, row], i) => (
        <rect
          key={`${column}-${row}`}
          x={column * size + 0.5}
          y={row * size + 0.5}
          width={size - 1}
          height={size - 1}
          strokeWidth={0}
          className={cn("fill-link/12", pulse && "animate-pulse")}
          style={pulse ? { animationDuration: "4s", animationDelay: `${-((i * 1.3) % 4)}s` } : undefined}
        />
      ))}
    </svg>
  );
}
