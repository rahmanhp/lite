import type { ComponentProps, CSSProperties } from "react";
import { cn } from "@/lib/cn";
import type { TextTag } from "./effect-utils";

export type TextShimmerProps = Omit<ComponentProps<"span">, "ref"> & {
  as?: Exclude<TextTag, "div">;
  /** Seconds for one pass of the light. */
  duration?: number;
};

/** Text with a band of light that passes over it, for something that is being worked on. */
export function TextShimmer({ as: Tag = "span", duration = 2.4, className, style, ...props }: TextShimmerProps) {
  return (
    <Tag
      data-slot="text-shimmer"
      className={cn("-mb-[0.15em] animate-shimmer bg-shimmer pb-[0.15em]", className)}
      style={{ animationDuration: `${duration}s`, ...style } as CSSProperties}
      {...props}
    />
  );
}
