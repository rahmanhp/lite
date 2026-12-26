import { cva, type VariantProps } from "class-variance-authority";
import type { Snippet } from "svelte";
import type { HTMLButtonAttributes } from "svelte/elements";

/** Figma `Web / Button`: Primary, Secondary, Ghost, Danger × sm 32, md 36, lg 44. */
export const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md font-medium whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-fg hover:bg-primary-hover",
        secondary: "border border-line bg-bg text-fg hover:bg-muted",
        ghost: "text-fg hover:bg-muted",
        danger: "bg-danger-solid text-primary-fg hover:bg-danger-solid/90",
      },
      size: {
        sm: "h-8 px-3 text-small [&_svg]:size-4",
        md: "h-9 px-4 text-small [&_svg]:size-4",
        lg: "h-11 px-5 text-body [&_svg]:size-5",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type ButtonProps = HTMLButtonAttributes &
  VariantProps<typeof buttonVariants> & {
    /** Render the child element (a link, for example) with the button's styles instead of a `<button>`. */
    child?: Snippet<[{ props: Record<string, unknown> }]>;
  };
