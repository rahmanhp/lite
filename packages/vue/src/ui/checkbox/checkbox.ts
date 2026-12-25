import { cva } from "class-variance-authority";

/** Figma `Web / Checkbox`: Off (`line-strong` border), On and Mixed (`primary`); box 14, 16, 20. */
export const checkboxVariants = cva(
  "peer inline-flex shrink-0 cursor-pointer items-center justify-center rounded-sm border border-line-strong bg-bg text-primary-fg transition-colors disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary",
  {
    variants: {
      size: {
        sm: "size-3.5 [&_svg]:size-3",
        md: "size-4 [&_svg]:size-3.5",
        lg: "size-5 [&_svg]:size-4.5",
      },
    },
    defaultVariants: { size: "md" },
  },
);
