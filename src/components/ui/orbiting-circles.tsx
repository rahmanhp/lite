import { Children, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export type OrbitingCirclesProps = ComponentProps<"div"> & {
  /** What stands in the middle, such as a logo. */
  center?: ReactNode;
};

/** The square stage of the orbits. Put one or more OrbitRing in it. */
export function OrbitingCircles({ center, className, children, ...props }: OrbitingCirclesProps) {
  return (
    <div data-slot="orbiting-circles" className={cn("@container relative flex aspect-square w-full max-w-96 items-center justify-center", className)} {...props}>
      {children}
      {center && <div className="relative">{center}</div>}
    </div>
  );
}

export type OrbitRingProps = Omit<ComponentProps<"ul">, "ref"> & {
  /** From the middle to the ring, as a share of the width of the stage: up to 45. */
  radius?: number;
  /** Seconds for one round. */
  duration?: number;
  reverse?: boolean;
  /** Draws the ring. */
  line?: boolean;
};

/** One orbit. Its children stand at the same distance from each other, stay upright and go round. */
export function OrbitRing({ radius = 40, duration = 24, reverse = false, line = true, className, style, children, ...props }: OrbitRingProps) {
  const items = Children.toArray(children);
  return (
    <ul
      data-slot="orbit-ring"
      className={cn("absolute inset-0 flex list-none items-center justify-center", className)}
      style={{ "--effect-duration": `${duration}s`, "--orbit-radius": `${radius}cqw`, ...style } as CSSProperties}
      {...props}
    >
      {line && <li aria-hidden="true" className="absolute rounded-full border border-line" style={{ width: `${radius * 2}cqw`, height: `${radius * 2}cqw` }} />}
      {items.map((item, i) => {
        const from = `${Math.round((360 / items.length) * i)}deg`;
        return (
          <li
            key={i}
            className={cn("absolute animate-orbit", reverse && "[animation-direction:reverse]")}
            // The same place as the start of the animation, for reduced motion.
            style={{ "--orbit-from": from, transform: `rotate(${from}) translateX(var(--orbit-radius)) rotate(-${from})` } as CSSProperties}
          >
            {item}
          </li>
        );
      })}
    </ul>
  );
}
