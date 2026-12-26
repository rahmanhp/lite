import { RadioGroup as RadioGroupPrimitive } from "bits-ui";
import { cva, type VariantProps } from "class-variance-authority";

/** Figma `Web / Radio`: Off (`line-strong` ring), On (`primary` with a `primary-fg` dot); 14, 16, 20. */
export const radioVariants = cva(
  "peer inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full border border-line-strong bg-bg transition-colors disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger data-[state=checked]:border-primary data-[state=checked]:bg-primary",
  {
    variants: {
      size: {
        sm: "size-3.5 [&_span]:size-1.5",
        md: "size-4 [&_span]:size-1.5",
        lg: "size-5 [&_span]:size-2",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export type RadioGroupProps<T extends string = string> = Omit<RadioGroupPrimitive.RootProps, "value" | "onValueChange"> & {
  value?: T;
  /** The one that is chosen at first. */
  defaultValue?: T;
  onValueChange?: (value: T) => void;
};

export type RadioGroupItemProps = RadioGroupPrimitive.ItemProps & VariantProps<typeof radioVariants>;
