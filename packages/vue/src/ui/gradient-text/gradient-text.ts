import { cva } from "class-variance-authority";

/** The colors are text tokens, so they keep their contrast in Light and Dark. */
export const gradientTextVariants = cva(
  "-mb-[0.15em] bg-linear-to-r bg-clip-text pb-[0.15em] text-transparent [-webkit-box-decoration-break:clone] [box-decoration-break:clone]",
  {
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
  },
);
