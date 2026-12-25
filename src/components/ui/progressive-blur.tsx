import type { ComponentProps, CSSProperties } from "react";
import { cn } from "@/lib/cn";

const SIDES = { top: "inset-x-0 top-0", bottom: "inset-x-0 bottom-0", left: "inset-y-0 left-0", right: "inset-y-0 right-0" };

export type ProgressiveBlurProps = Omit<ComponentProps<"div">, "children"> & {
  /** The edge where the blur is strongest. */
  side?: keyof typeof SIDES;
  /** How far it reaches in, as a CSS length. */
  size?: string;
  /** The strongest blur, in px. */
  strength?: number;
};

const LAYERS = 5;

/** A blur that grows towards one edge, over a picture or a list that scrolls on. Its box needs `relative`. */
export function ProgressiveBlur({ side = "bottom", size = "6rem", strength = 16, className, style, ...props }: ProgressiveBlurProps) {
  const across = side === "left" || side === "right";
  return (
    <div
      aria-hidden="true"
      data-slot="progressive-blur"
      className={cn("pointer-events-none absolute", SIDES[side], className)}
      style={{ [across ? "width" : "height"]: size, ...style }}
      {...props}
    >
      {Array.from({ length: LAYERS }, (_, i) => {
        // Each layer is twice as strong as the one before and starts nearer to the edge.
        const blur = `blur(${strength / 2 ** (LAYERS - 1 - i)}px)`;
        const [from, to] = [(i * 100) / (LAYERS + 1), ((i + 2) * 100) / (LAYERS + 1)];
        const mask = `linear-gradient(to ${side}, transparent ${from}%, #000 ${to}%)`;
        return <span key={i} className="absolute inset-0" style={{ backdropFilter: blur, WebkitBackdropFilter: blur, maskImage: mask } as CSSProperties} />;
      })}
    </div>
  );
}
