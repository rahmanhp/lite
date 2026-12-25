import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { Button, type ButtonProps } from "./button";

export type ShimmerButtonProps = Omit<ButtonProps, "asChild"> & {
  /** Seconds from one pass of the light to the next. */
  duration?: number;
};

/** A button with a light that passes over it now and then, for the one main action of a landing page. */
export function ShimmerButton({ duration = 4, className, style, children, ...props }: ShimmerButtonProps) {
  return (
    <Button
      data-slot="shimmer-button"
      className={cn("relative isolate overflow-hidden", className)}
      style={{ "--effect-duration": `${duration}s`, ...style } as CSSProperties}
      {...props}
    >
      {/* Under the words, so they stay easy to read. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 -z-10 w-1/2 animate-sweep bg-linear-100 from-transparent via-current/20 to-transparent motion-reduce:hidden"
      />
      {children}
    </Button>
  );
}
