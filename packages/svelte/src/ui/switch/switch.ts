import { Switch as SwitchPrimitive } from "bits-ui";
import { cva, type VariantProps } from "class-variance-authority";

/** Figma `Web / Switch`: track `line-strong` (Off) or `primary` (On), white thumb; sm 28×16, md 36×20. */
export const switchVariants = cva(
  "peer inline-flex shrink-0 cursor-pointer items-center rounded-full bg-line-strong px-0.5 transition-colors disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary",
  {
    variants: {
      size: {
        sm: "h-4 w-7",
        md: "h-5 w-9",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export const THUMB = { sm: "size-3 data-[state=checked]:translate-x-3", md: "size-4 data-[state=checked]:translate-x-4" } as const;

export type SwitchProps = SwitchPrimitive.RootProps &
  VariantProps<typeof switchVariants> & {
    /** On at first. */
    defaultChecked?: boolean;
  };
