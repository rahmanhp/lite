/** @jsxImportSource preact */
import { cn } from "@/lib/cn";
import type { ComponentProps } from "@/lib/props";
import { isCalm } from "../effect-utils/effect-utils";

export type TiltCardProps = ComponentProps<"div"> & {
  /** The steepest angle, in degrees. */
  max?: number;
  /** A soft light that moves with the angle. */
  glare?: boolean;
};
/** A card that leans towards the mouse, as if it had a depth. On touch screens and with reduced motion it lies flat. */
export function TiltCard({ max = 8, glare = true, className, onPointerMove, onPointerLeave, children, ...props }: TiltCardProps) {
  return (
    // The outer box stays flat, so the edge of the card can't run away from the mouse.
    <div
      data-slot="tilt-card"
      className="group/tilt flex perspective-distant"
      onPointerMove={(event) => {
        onPointerMove?.(event);
        if (event.pointerType !== "mouse" || isCalm()) return;
        const box = event.currentTarget.getBoundingClientRect();
        const x = (event.clientX - box.left) / box.width - 0.5;
        const y = (event.clientY - box.top) / box.height - 0.5;
        const { style } = event.currentTarget;
        style.setProperty("--tilt-x", `${(-y * 2 * max).toFixed(2)}deg`);
        style.setProperty("--tilt-y", `${(x * 2 * max).toFixed(2)}deg`);
        style.setProperty("--glare-x", `${Math.round((x + 0.5) * 100)}%`);
        style.setProperty("--glare-y", `${Math.round((y + 0.5) * 100)}%`);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        for (const name of ["--tilt-x", "--tilt-y"]) event.currentTarget.style.removeProperty(name);
      }}
      {...props}
    >
      <div
        className={cn(
          "relative w-full overflow-hidden rounded-lg border border-line bg-bg text-fg shadow-sm transition-[transform,box-shadow] duration-(--duration-slow) ease-out transform-3d group-hover/tilt:shadow-lg",
          className,
        )}
        style={{ transform: "rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg))" }}
      >
        {children}
        {glare && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-(--duration-slower) group-hover/tilt:opacity-100 motion-reduce:hidden pointer-coarse:hidden"
            style={{ backgroundImage: "radial-gradient(circle at var(--glare-x, 50%) var(--glare-y, 0%), rgb(255 255 255 / 0.22), transparent 55%)" }}
          />
        )}
      </div>
    </div>
  );
}
