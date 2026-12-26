import { cva } from "class-variance-authority";

/** Figma `Web / Link`: Body/Small Medium, Default (`link`) or Muted (`fg-muted`, `fg` on hover). */
export const linkVariants = cva(
  "inline-flex items-center gap-1 rounded-sm text-small font-medium underline-offset-4 transition-colors [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      tone: {
        default: "text-link hover:underline",
        muted: "text-fg-muted hover:text-fg",
      },
    },
    defaultVariants: { tone: "default" },
  },
);
