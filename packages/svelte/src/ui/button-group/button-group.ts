import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "svelte/elements";
import { createContext } from "@/lib/context";

/** Figma `Web / Button Group`: joined segments in one `line` border with dividers; the active one on `muted`. */
export const buttonGroupVariants = cva(
  "inline-flex items-stretch divide-x divide-line overflow-hidden rounded-md border border-line bg-bg",
  {
    variants: { size: { sm: "h-8", md: "h-9", lg: "h-11" } },
    defaultVariants: { size: "md" },
  },
);

export const buttonGroupItemVariants = cva(
  "inline-flex cursor-pointer items-center justify-center gap-2 font-medium whitespace-nowrap text-fg transition-colors hover:bg-surface focus-visible:-outline-offset-2 disabled:pointer-events-none disabled:opacity-50 aria-pressed:bg-muted aria-[current]:bg-muted [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: { size: { sm: "px-3 text-small", md: "px-4 text-small", lg: "px-5 text-body" } },
    defaultVariants: { size: "md" },
  },
);

export type Size = VariantProps<typeof buttonGroupVariants>["size"];

export const SizeContext = createContext<Size>("md");

export type ButtonGroupProps = HTMLAttributes<HTMLDivElement> & { size?: Size };
