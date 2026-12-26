import { CheckCircleStrokeIcon, InfoStrokeIcon, WarningStrokeIcon } from "@liteds/icons-svelte";
import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";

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

export type AlertProps = HTMLAttributes<HTMLDivElement> &
  VariantProps<typeof alertVariants> & {
    /** Replaces the tone's icon; pass `null` for none. */
    icon?: RenderNode;
    /** Shown at the end, such as a close IconButton. */
    action?: RenderNode;
  };
