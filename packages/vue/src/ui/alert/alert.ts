import { CheckCircleStrokeIcon, InfoStrokeIcon, WarningStrokeIcon } from "@liteds/icons-vue";
import { cva } from "class-variance-authority";

/** Figma `Web / Alert`: Info, Success, Warning, Danger on their `-subtle` color, icon in the tone color. */
export const alertVariants = cva("flex w-full items-start gap-3 rounded-md px-4 py-3 [&>svg]:size-5 [&>svg]:shrink-0", {
  variants: {
    tone: {
      info: "bg-info-subtle [&>svg]:text-info",
      success: "bg-success-subtle [&>svg]:text-success",
      warning: "bg-warning-subtle [&>svg]:text-warning",
      danger: "bg-danger-subtle [&>svg]:text-danger",
    },
  },
  defaultVariants: { tone: "info" },
});

export const ICONS = {
  info: InfoStrokeIcon,
  success: CheckCircleStrokeIcon,
  warning: WarningStrokeIcon,
  danger: WarningStrokeIcon,
} as const;
