import { cva } from "class-variance-authority";

/** Figma `Web / Dialog`: sm 400, md 480, lg 640 wide; padding 24, gap 16, radius lg, Elevation/lg. */
export const dialogVariants = cva(
  "fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 overflow-y-auto rounded-lg border border-line bg-bg p-6 text-fg shadow-lg outline-none data-[state=open]:animate-pop-in data-[state=closed]:animate-pop-out",
  {
    variants: {
      size: {
        sm: "max-w-100",
        md: "max-w-120",
        lg: "max-w-160",
      },
    },
    defaultVariants: { size: "sm" },
  },
);
