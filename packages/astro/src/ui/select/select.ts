import { cva } from "class-variance-authority";

/** Figma `Web / Select`: the Input box (sm 32, md 36, lg 44) with a chevron; `link` border while open. */
export const selectTriggerVariants = cva(
  "flex w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-md border border-line bg-bg text-left text-fg transition-colors hover:border-line-strong focus-visible:border-link focus-visible:ring-1 focus-visible:ring-link focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-muted disabled:text-fg-subtle aria-invalid:border-danger data-[placeholder]:text-fg-muted data-[state=open]:border-link [&>span]:truncate",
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
