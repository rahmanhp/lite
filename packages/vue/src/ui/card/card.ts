import { cva } from "class-variance-authority";

/** Figma `Web / Card`: Outlined (`line` border) or Elevated (Elevation/md); padding 20, gap 16, radius lg. */
export const cardVariants = cva("flex flex-col gap-4 rounded-lg bg-bg p-5 text-fg", {
  variants: {
    variant: {
      outlined: "border border-line",
      elevated: "shadow-md",
    },
  },
  defaultVariants: { variant: "outlined" },
});
