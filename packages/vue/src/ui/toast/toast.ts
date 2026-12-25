import { CheckCircleStrokeIcon, WarningStrokeIcon } from "@liteds/icons-vue";
import { cva } from "class-variance-authority";

/** Figma `Web / Toast`: Default, Success, Danger; `bg` card with `line` border and Elevation/lg. */
export const toastVariants = cva(
  "flex w-full items-start gap-3 rounded-lg border border-line bg-bg px-4 py-3 shadow-lg data-[state=closed]:animate-toast-out data-[state=open]:animate-toast-in data-[swipe=end]:animate-toast-out [&>svg]:size-5 [&>svg]:shrink-0",
  {
    variants: {
      tone: {
        default: "",
        success: "[&>svg]:text-success",
        danger: "[&>svg]:text-danger",
      },
    },
    defaultVariants: { tone: "default" },
  },
);

export const ICONS = { default: null, success: CheckCircleStrokeIcon, danger: WarningStrokeIcon } as const;
