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
      // The label keeps its place, so the button keeps its width, and a ring turns over it.
      loading: {
        true: "relative text-transparent! after:absolute after:size-4 after:animate-spin after:rounded-full after:border-2 *:opacity-0 disabled:opacity-100 aria-disabled:opacity-100",
      },
    },
    compoundVariants: [
      { loading: true, variant: ["primary", "danger"], class: "after:border-primary-fg/30 after:border-t-primary-fg" },
      { loading: true, variant: ["secondary", "ghost"], class: "after:border-fg/20 after:border-t-fg" },
      { loading: true, size: "lg", class: "after:size-5" },
    ],
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type ButtonProps = HTMLButtonAttributes &
  Omit<VariantProps<typeof buttonVariants>, "loading"> & {
    /** Render the child element (a link, for example) with the button's styles instead of a `<button>`. */
    child?: Snippet<[{ props: Record<string, unknown> }]>;
    /** Shows a turning ring in place of the label and takes no clicks, while the action runs. */
    loading?: boolean;
  };
