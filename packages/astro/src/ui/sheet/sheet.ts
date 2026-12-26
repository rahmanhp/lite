import { cva } from "class-variance-authority";

/** Figma `Web / Sheet`: Right (360 wide, full height) or Bottom (rounded top with a grabber). */
export const sheetVariants = cva(
  "fixed z-50 flex flex-col gap-4 overflow-y-auto bg-bg text-fg shadow-lg outline-none",
  {
    variants: {
      side: {
        right:
          "inset-y-0 right-0 h-full w-[calc(100%-3rem)] max-w-90 border-l border-line p-6 data-[state=open]:animate-sheet-in-right data-[state=closed]:animate-sheet-out-right",
        bottom:
          "inset-x-0 bottom-0 max-h-[85dvh] rounded-t-xl border-t border-line px-6 pt-3 pb-6 data-[state=open]:animate-sheet-in-bottom data-[state=closed]:animate-sheet-out-bottom",
      },
    },
    defaultVariants: { side: "right" },
  },
);
