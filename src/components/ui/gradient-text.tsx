import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, CSSProperties } from "react";
import { cn } from "@/lib/cn";
import type { TextTag } from "./effect-utils";

/** The colors are text tokens, so they keep their contrast in Light and Dark. */
export const gradientTextVariants = cva("-mb-[0.15em] bg-linear-to-r bg-clip-text pb-[0.15em] text-transparent [-webkit-box-decoration-break:clone] [box-decoration-break:clone]", {
  variants: {
    tone: {
      brand: "from-link via-info to-link",
      cool: "from-info via-success to-info",
      warm: "from-danger via-warning to-danger",
      fade: "from-fg via-fg-muted to-fg",
    },
    animate: { true: "animate-gradient-pan bg-size-[200%_100%]", false: "" },
  },
  defaultVariants: { tone: "brand", animate: false },
});

export type GradientTextProps = Omit<ComponentProps<"span">, "ref"> &
  VariantProps<typeof gradientTextVariants> & {
    as?: Exclude<TextTag, "div">;
    /** Seconds for the colors to move there and back. */
    duration?: number;
  };

/** Text in a gradient of two Lite colors, for one word or line in a large heading. */
export function GradientText({ as: Tag = "span", tone, animate, duration = 8, className, style, ...props }: GradientTextProps) {
  return (
    <Tag
      data-slot="gradient-text"
      className={cn(gradientTextVariants({ tone, animate }), className)}
      style={{ "--effect-duration": `${duration}s`, ...style } as CSSProperties}
      {...props}
    />
  );
}
