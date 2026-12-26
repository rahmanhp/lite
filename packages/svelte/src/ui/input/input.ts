import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLInputAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";

/** Figma `Web / Input`: sm 32, md 36, lg 44; Hover `line-strong`, Focus `link`, Error `danger`, Disabled `muted`. */
export const inputVariants = cva(
  "flex w-full min-w-0 rounded-md border border-line bg-bg text-fg transition-colors placeholder:text-fg-subtle hover:border-line-strong focus-visible:border-link focus-visible:ring-1 focus-visible:ring-link focus-visible:outline-none aria-invalid:border-danger aria-invalid:focus-visible:ring-danger disabled:cursor-not-allowed disabled:border-line disabled:bg-muted disabled:text-fg-subtle",
  {
    variants: {
      size: {
        sm: "h-8 px-2.5 text-small",
        md: "h-9 px-3 text-small",
        lg: "h-11 px-3.5 text-body",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export const ICON_PAD = { sm: "pl-8.5", md: "pl-9", lg: "pl-9.5" } as const;

export const ICON_POS = { sm: "left-2.5", md: "left-3", lg: "left-3.5" } as const;

export type InputProps = Omit<HTMLInputAttributes, "size"> &
  VariantProps<typeof inputVariants> & {
    /** A 16px icon inside the field, before the value (decorative). */
    leadingIcon?: RenderNode;
  };
